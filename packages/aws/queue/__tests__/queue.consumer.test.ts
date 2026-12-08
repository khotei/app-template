import { assert, describe, it } from '@effect/vitest'
import { Array as Arr, Context, Effect, Layer, Order, Ref, Schema } from 'effect'

import { recordLogs } from '@app-template/packages/testing'

import { QueueConsumer, type SqsEvent } from '#aws/queue/queue.consumer'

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

class Punged extends Schema.TaggedClass<Punged>()('Punged', { ping: Schema.String }) {}

/** Another class under `Pinged`'s tag, with a field the queue's `Pinged` never carries. */
class PingedRenamed extends Schema.TaggedClass<PingedRenamed>()('Pinged', {
  text: Schema.Number,
}) {}

/** A queue of two events, told apart by their tags. */
const pingPong = { queue: { name: 'ping-pong', schema: Schema.Union([Pinged, Ponged]) } }

const buildRecord = (messageId: string, body: string) => ({ messageId, body })

/** The body of a `Pinged` of `ping`. */
const buildPinged = (ping: string) => JSON.stringify({ _tag: 'Pinged', ping })

describe('QueueConsumer.make', () => {
  it.effect('reports a record whose handler fails, and acknowledges the others', () =>
    Effect.gen(function* () {
      const seen = yield* Ref.make<ReadonlyArray<string>>([])
      const event: SqsEvent = {
        Records: [buildRecord('a', buildPinged('ok')), buildRecord('b', buildPinged('boom'))],
      }

      const response = yield* QueueConsumer.make(Pinged, [
        QueueConsumer.on(Pinged, ({ ping }) =>
          Ref.update(seen, Arr.append(ping)).pipe(
            Effect.andThen(ping === 'boom' ? Effect.fail('boom') : Effect.void),
          ),
        ),
      ]).consume(event)

      assert.deepStrictEqual(response, { batchItemFailures: [{ itemIdentifier: 'b' }] })
      assert.deepStrictEqual(Arr.sort(yield* Ref.get(seen), Order.String), ['boom', 'ok'])
    }),
  )

  it.effect(
    "reports a record whose handler dies, and logs the defect under the record's event",
    () => {
      const { logs, layer: logger } = recordLogs('queue', 'queueMessageId', 'event')
      return Effect.gen(function* () {
        const response = yield* QueueConsumer.make(Pinged, [
          QueueConsumer.on(Pinged, ({ ping }) =>
            ping === 'boom' ? Effect.die('boom') : Effect.void,
          ),
        ]).consume({
          Records: [buildRecord('a', buildPinged('boom')), buildRecord('b', buildPinged('ok'))],
        })

        assert.deepStrictEqual(response, { batchItemFailures: [{ itemIdentifier: 'a' }] })
        assert.deepStrictEqual(logs, [['Error', 'queue message failed', 'pinged', 'a', 'Pinged']])
      }).pipe(Effect.provide(logger))
    },
  )

  it.effect('runs on each message the handler of its event, over the services it reads', () =>
    Effect.gen(function* () {
      const seen = yield* Ref.make<ReadonlyArray<string>>([])

      yield* QueueConsumer.make(pingPong, [
        QueueConsumer.on(
          Pinged,
          Effect.fnUntraced(function* ({ ping }: Pinged) {
            const { label } = yield* Replies
            yield* Ref.update(seen, Arr.append(`${label} ${ping}`))
          }),
        ),
        QueueConsumer.on(
          Ponged,
          Effect.fnUntraced(function* ({ ping }: Ponged) {
            const { label } = yield* Titles
            yield* Ref.update(seen, Arr.append(`${label} ${ping}`))
          }),
        ),
      ]).consume({
        Records: [
          buildRecord('a', buildPinged('p1')),
          buildRecord('b', JSON.stringify({ _tag: 'Ponged', ping: 'p2' })),
        ],
      })

      assert.deepStrictEqual(Arr.sort(yield* Ref.get(seen), Order.String), ['reply p1', 'title p2'])
    }).pipe(
      Effect.provideService(Replies, { label: 'reply' }),
      Effect.provideService(Titles, { label: 'title' }),
    ),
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

        const response = yield* QueueConsumer.make(loose, [
          QueueConsumer.on(Pinged, ({ ping }) => Ref.update(seen, Arr.append(ping))),
        ]).consume({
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

  it('refuses at compile time a list of handlers that is not one per event of the queue', () => {
    const onPinged = QueueConsumer.on(Pinged, () => Effect.void)
    const onPonged = QueueConsumer.on(Ponged, () => Effect.void)
    // @ts-expect-error an event of the queue with no handler would be acknowledged unrun
    QueueConsumer.make(pingPong, [onPinged])
    // @ts-expect-error an event the queue does not carry
    QueueConsumer.make(pingPong, [onPinged, onPonged, QueueConsumer.on(Punged, () => Effect.void)])
    // @ts-expect-error the same event twice
    QueueConsumer.make(pingPong, [onPinged, onPonged, onPinged])
    // @ts-expect-error no handler at all
    QueueConsumer.make(pingPong, [])
    // @ts-expect-error a handler of another class under the event's tag reads fields it lacks
    QueueConsumer.make(pingPong, [QueueConsumer.on(PingedRenamed, () => Effect.void), onPonged])
  })

  it.effect('reports a body that does not decode, unrun, and logs its decode error', () => {
    const { logs, layer: logger } = recordLogs('queue', 'queueMessageId')
    return Effect.gen(function* () {
      const response = yield* QueueConsumer.make(Pinged, [
        QueueConsumer.on(Pinged, () => Effect.die('handler ran')),
      ]).consume({ Records: [buildRecord('a', '{"_tag":"Pinged","ping":1}')] })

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

describe('QueueConsumer.toHandler', () => {
  it.effect('builds its layer once and runs each event over the services it built', () =>
    Effect.gen(function* () {
      const builds = yield* Ref.make(0)
      const seen = yield* Ref.make<ReadonlyArray<string>>([])
      const consumer = QueueConsumer.make(Pinged, [
        QueueConsumer.on(
          Pinged,
          Effect.fnUntraced(function* ({ ping }) {
            const { label } = yield* Replies
            yield* Ref.update(seen, Arr.append(`${label}:${ping}`))
          }),
        ),
      ])
      const RepliesBuilt = Layer.effect(
        Replies,
        Ref.updateAndGet(builds, (n) => n + 1).pipe(Effect.map((n) => ({ label: `build ${n}` }))),
      )

      const handle = yield* QueueConsumer.toHandler(consumer, RepliesBuilt)
      yield* handle({ Records: [buildRecord('a', buildPinged('one'))] })
      yield* handle({ Records: [buildRecord('b', buildPinged('two'))] })

      assert.strictEqual(yield* Ref.get(builds), 1)
      assert.deepStrictEqual(yield* Ref.get(seen), ['build 1:one', 'build 1:two'])
    }),
  )
})
