import { assert, describe, it } from '@effect/vitest'
import { Array as Arr, Context, Deferred, Effect, Order, Ref, Schema } from 'effect'

import { recordLogs } from '@app-template/packages/testing'

import { QueueWorker, type SqsEvent } from '#aws/queue/queue-worker'

class Replies extends Context.Service<Replies, { readonly label: string }>()(
  '@app-template/packages/aws/queue/Replies',
) {}

class Titles extends Context.Service<Titles, { readonly label: string }>()(
  '@app-template/packages/aws/queue/Titles',
) {}

class Pinged extends Schema.TaggedClass<Pinged>()('Pinged', { ping: Schema.String }) {
  static readonly queue = { name: 'pinged', schema: this }
}

class Ponged extends Schema.TaggedClass<Ponged>()('Ponged', { ping: Schema.String }) {}

/** A queue of two events, told apart by their tags. */
const pingPong = { queue: { name: 'ping-pong', schema: Schema.Union([Pinged, Ponged]) } }

const buildRecord = (messageId: string, body: string) => ({ messageId, body })

/** The body of a `Pinged` of `ping`. */
const buildPinged = (ping: string) => JSON.stringify({ _tag: 'Pinged', ping })

describe('QueueWorker.make', () => {
  it.effect('reports a record whose handler fails, and acknowledges the others', () =>
    Effect.gen(function* () {
      const seen = yield* Ref.make<ReadonlyArray<string>>([])
      const event: SqsEvent = {
        Records: [buildRecord('a', buildPinged('ok')), buildRecord('b', buildPinged('boom'))],
      }

      const response = yield* QueueWorker.make(Pinged, {
        Pinged: {
          record: ({ ping }) =>
            Ref.update(seen, (all) => Arr.append(all, ping)).pipe(
              Effect.andThen(ping === 'boom' ? Effect.fail('boom') : Effect.void),
            ),
        },
      }).consume(event)

      assert.deepStrictEqual(response, { batchItemFailures: [{ itemIdentifier: 'b' }] })
      assert.deepStrictEqual(Arr.sort(yield* Ref.get(seen), Order.String), ['boom', 'ok'])
    }),
  )

  it.effect('reports a record whose handler dies', () =>
    Effect.gen(function* () {
      const response = yield* QueueWorker.make(Pinged, {
        Pinged: { record: ({ ping }) => (ping === 'boom' ? Effect.die('boom') : Effect.void) },
      }).consume({
        Records: [buildRecord('a', buildPinged('boom')), buildRecord('b', buildPinged('ok'))],
      })

      assert.deepStrictEqual(response, { batchItemFailures: [{ itemIdentifier: 'a' }] })
    }),
  )

  it.effect('runs every handler on a message, each over the services it reads', () =>
    Effect.gen(function* () {
      const seen = yield* Ref.make<ReadonlyArray<string>>([])

      yield* QueueWorker.make(Pinged, {
        Pinged: {
          reply: Effect.fnUntraced(function* ({ ping }: Pinged) {
            const { label } = yield* Replies
            yield* Ref.update(seen, (all) => Arr.append(all, `${label} ${ping}`))
          }),
          title: Effect.fnUntraced(function* ({ ping }: Pinged) {
            const { label } = yield* Titles
            yield* Ref.update(seen, (all) => Arr.append(all, `${label} ${ping}`))
          }),
        },
      }).consume({ Records: [buildRecord('a', buildPinged('ok'))] })

      assert.deepStrictEqual(Arr.sort(yield* Ref.get(seen), Order.String), ['reply ok', 'title ok'])
    }).pipe(
      Effect.provideService(Replies, { label: 'reply' }),
      Effect.provideService(Titles, { label: 'title' }),
    ),
  )

  it.effect("runs a message's handlers at once, so one may wait on another", () =>
    Effect.gen(function* () {
      const titled = yield* Deferred.make<void>()

      yield* QueueWorker.make(Pinged, {
        Pinged: {
          reply: () => Deferred.await(titled),
          title: () => Deferred.succeed(titled, undefined),
        },
      }).consume({ Records: [buildRecord('a', buildPinged('ok'))] })

      assert.isTrue(yield* Deferred.isDone(titled))
    }),
  )

  it.effect(
    "runs a message's other handlers to their end when one dies, and logs the defect under its id",
    () => {
      const { logs, layer: logger } = recordLogs('queue', 'queueMessageId', 'event', 'handler')
      return Effect.gen(function* () {
        const seen = yield* Ref.make<ReadonlyArray<string>>([])

        yield* QueueWorker.make(Pinged, {
          Pinged: {
            reply: () => Effect.die('boom'),
            title: ({ ping }) =>
              Effect.yieldNow.pipe(
                Effect.andThen(Ref.update(seen, (all) => Arr.append(all, ping))),
              ),
          },
        }).consume({ Records: [buildRecord('a', buildPinged('ok'))] })

        assert.deepStrictEqual(yield* Ref.get(seen), ['ok'])
        assert.deepStrictEqual(logs, [
          ['Error', 'queue message failed', 'pinged', 'a', 'Pinged', 'reply'],
        ])
      }).pipe(Effect.provide(logger))
    },
  )

  it.effect("runs on each message the handlers of its event's tag alone", () =>
    Effect.gen(function* () {
      const seen = yield* Ref.make<ReadonlyArray<string>>([])

      yield* QueueWorker.make(pingPong, {
        Pinged: { record: ({ ping }) => Ref.update(seen, Arr.append(`pinged ${ping}`)) },
        Ponged: { record: ({ ping }) => Ref.update(seen, Arr.append(`ponged ${ping}`)) },
      }).consume({
        Records: [
          buildRecord('a', buildPinged('p1')),
          buildRecord('b', JSON.stringify({ _tag: 'Ponged', ping: 'p2' })),
        ],
      })

      assert.deepStrictEqual(Arr.sort(yield* Ref.get(seen), Order.String), [
        'pinged p1',
        'ponged p2',
      ])
    }),
  )

  it.effect(
    "reports a decoded message whose tag has no handler, logged, and runs the batch's others",
    () => {
      const { logs, layer: logger } = recordLogs('queue', 'queueMessageId', 'event')
      return Effect.gen(function* () {
        const seen = yield* Ref.make<ReadonlyArray<string>>([])
        // A schema whose tag is any string decodes a tag the handlers lack.
        const loose = {
          queue: {
            name: 'pinged',
            schema: Schema.Struct({ _tag: Schema.String, ping: Schema.String }),
          },
        }

        const response = yield* QueueWorker.make(loose, {
          Pinged: { record: ({ ping }) => Ref.update(seen, Arr.append(ping)) },
        }).consume({
          Records: [
            buildRecord('a', buildPinged('p1')),
            buildRecord('b', JSON.stringify({ _tag: 'Ponged', ping: 'p2' })),
          ],
        })

        assert.deepStrictEqual(response, { batchItemFailures: [{ itemIdentifier: 'b' }] })
        assert.deepStrictEqual(yield* Ref.get(seen), ['p1'])
        assert.deepStrictEqual(logs, [
          ['Error', 'queue message has no handler', 'pinged', 'b', 'Ponged'],
        ])
      }).pipe(Effect.provide(logger))
    },
  )

  it('refuses a worker with no handler at compile time', () => {
    // @ts-expect-error a tag with no handler would acknowledge its every message unrun
    QueueWorker.make(Pinged, { Pinged: {} })
  })

  it.effect('reports a body that does not decode, unrun, and logs its decode error', () => {
    const { logs, layer: logger } = recordLogs('queue', 'queueMessageId')
    return Effect.gen(function* () {
      const response = yield* QueueWorker.make(Pinged, {
        Pinged: { reply: () => Effect.die('handler ran') },
      }).consume({ Records: [buildRecord('a', '{"_tag":"Pinged","ping":1}')] })

      assert.deepStrictEqual(response, { batchItemFailures: [{ itemIdentifier: 'a' }] })
      assert.deepStrictEqual(
        Arr.map(logs, ([level, message, queue, queueMessageId, error]) => [
          level,
          message,
          queue,
          queueMessageId,
          Schema.isSchemaError(error),
        ]),
        [['Error', 'queue message does not decode', 'pinged', 'a', true]],
      )
    }).pipe(Effect.provide(logger))
  })
})
