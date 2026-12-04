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

class Pinged extends Schema.Class<Pinged>('Pinged')({ ping: Schema.String }) {
  static readonly queue = { name: 'pinged', schema: this }
}

const buildRecord = (messageId: string, body: string) => ({ messageId, body })

describe('QueueWorker.make', () => {
  it.effect('reports a record whose handler fails, and acknowledges the others', () =>
    Effect.gen(function* () {
      const seen = yield* Ref.make<ReadonlyArray<string>>([])
      const event: SqsEvent = {
        Records: [buildRecord('a', '{"ping":"ok"}'), buildRecord('b', '{"ping":"boom"}')],
      }

      const response = yield* QueueWorker.make(Pinged, {
        record: ({ ping }) =>
          Ref.update(seen, (all) => Arr.append(all, ping)).pipe(
            Effect.andThen(ping === 'boom' ? Effect.fail('boom') : Effect.void),
          ),
      }).consume(event)

      assert.deepStrictEqual(response, { batchItemFailures: [{ itemIdentifier: 'b' }] })
      assert.deepStrictEqual(Arr.sort(yield* Ref.get(seen), Order.String), ['boom', 'ok'])
    }),
  )

  it.effect('reports a record whose handler dies', () =>
    Effect.gen(function* () {
      const response = yield* QueueWorker.make(Pinged, {
        record: ({ ping }) => (ping === 'boom' ? Effect.die('boom') : Effect.void),
      }).consume({
        Records: [buildRecord('a', '{"ping":"boom"}'), buildRecord('b', '{"ping":"ok"}')],
      })

      assert.deepStrictEqual(response, { batchItemFailures: [{ itemIdentifier: 'a' }] })
    }),
  )

  it.effect('runs every handler on a message, each over the services it reads', () =>
    Effect.gen(function* () {
      const seen = yield* Ref.make<ReadonlyArray<string>>([])

      yield* QueueWorker.make(Pinged, {
        reply: Effect.fnUntraced(function* ({ ping }: Pinged) {
          const { label } = yield* Replies
          yield* Ref.update(seen, (all) => Arr.append(all, `${label} ${ping}`))
        }),
        title: Effect.fnUntraced(function* ({ ping }: Pinged) {
          const { label } = yield* Titles
          yield* Ref.update(seen, (all) => Arr.append(all, `${label} ${ping}`))
        }),
      }).consume({ Records: [buildRecord('a', '{"ping":"ok"}')] })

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
        reply: () => Deferred.await(titled),
        title: () => Deferred.succeed(titled, undefined),
      }).consume({ Records: [buildRecord('a', '{"ping":"ok"}')] })

      assert.isTrue(yield* Deferred.isDone(titled))
    }),
  )

  it.effect(
    "runs a message's other handlers to their end when one dies, and logs the defect under its id",
    () => {
      const { logs, layer: logger } = recordLogs('queue', 'queueMessageId', 'handler')
      return Effect.gen(function* () {
        const seen = yield* Ref.make<ReadonlyArray<string>>([])

        yield* QueueWorker.make(Pinged, {
          reply: () => Effect.die('boom'),
          title: ({ ping }) =>
            Effect.yieldNow.pipe(Effect.andThen(Ref.update(seen, (all) => Arr.append(all, ping)))),
        }).consume({ Records: [buildRecord('a', '{"ping":"ok"}')] })

        assert.deepStrictEqual(yield* Ref.get(seen), ['ok'])
        assert.deepStrictEqual(logs, [['Error', 'queue message failed', 'pinged', 'a', 'reply']])
      }).pipe(Effect.provide(logger))
    },
  )

  it('refuses a worker with no handler at compile time', () => {
    // @ts-expect-error a worker with no handler would acknowledge every message unrun
    QueueWorker.make(Pinged, {})
  })

  it.effect('reports a body that does not decode, unrun, and logs its decode error', () => {
    const { logs, layer: logger } = recordLogs('queue', 'queueMessageId')
    return Effect.gen(function* () {
      const response = yield* QueueWorker.make(Pinged, {
        reply: () => Effect.die('handler ran'),
      }).consume({ Records: [buildRecord('a', '{"ping":1}')] })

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
