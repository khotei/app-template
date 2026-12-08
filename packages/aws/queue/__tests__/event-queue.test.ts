import { assert, describe, it } from '@effect/vitest'
import { Array as Arr, type Context, Effect, Layer, Ref, Schema } from 'effect'

import { recordLogs } from '@app-template/packages/testing'

import { EventQueue } from '#aws/queue/event-queue'
import { QueueConsumer } from '#aws/queue/queue.consumer'
import { QueueSender } from '#aws/queue/queue.sender'
import { QueueError } from '#aws/queue/queue-error'

class Pinged extends Schema.TaggedClass<Pinged>()('Pinged', {
  chatId: Schema.String,
  messageId: Schema.String,
}) {}

class PingedQueue extends EventQueue<PingedQueue>()(
  '@app-template/packages/aws/queue/__tests__/PingedQueue',
  { name: 'pinged', schema: Pinged },
) {}

/** A second queue of the same event, so its service has the same shape as `PingedQueue`'s. */
class RepingedQueue extends EventQueue<RepingedQueue>()(
  '@app-template/packages/aws/queue/__tests__/RepingedQueue',
  { name: 'repinged', schema: Pinged },
) {}

/** `PingedQueue` over a sender that puts each body through `send`. */
const layerPingedQueueTest = (send: Context.Service.Shape<typeof QueueSender>['send']) =>
  PingedQueue.layer.pipe(Layer.provide(Layer.succeed(QueueSender, { send })))

const pinged = new Pinged({ chatId: 'c1', messageId: 'm1' })

describe('EventQueue', () => {
  it.effect("sends the event, encoded by its schema, to its queue by the queue's name", () =>
    Effect.gen(function* () {
      const sent = yield* Ref.make<ReadonlyArray<readonly [string, string]>>([])

      yield* Effect.gen(function* () {
        const queue = yield* PingedQueue
        yield* queue.send(pinged)
      }).pipe(
        Effect.provide(
          layerPingedQueueTest((queue, body) =>
            Ref.update(sent, Arr.append([queue, body] as const)),
          ),
        ),
      )

      assert.deepStrictEqual(yield* Ref.get(sent), [
        ['pinged', '{"_tag":"Pinged","chatId":"c1","messageId":"m1"}'],
      ])
    }),
  )

  it.effect(
    "fails a send its sender refuses with the sender's QueueError, logged under the event's ids",
    () => {
      const { logs, layer: logger } = recordLogs('queue', 'chatId', 'messageId')
      return Effect.gen(function* () {
        const refusal = new QueueError({ cause: 'refused' })

        const error = yield* Effect.gen(function* () {
          const queue = yield* PingedQueue
          return yield* queue.send(pinged)
        }).pipe(Effect.provide(layerPingedQueueTest(() => Effect.fail(refusal))), Effect.flip)

        assert.strictEqual(error, refusal)
        assert.deepStrictEqual(
          Arr.map(logs, ([level, message, queue, chatId, messageId, logged]) => [
            level,
            message,
            queue,
            chatId,
            messageId,
            logged === error,
          ]),
          [['Error', 'event not queued', 'pinged', 'c1', 'm1', true]],
        )
      }).pipe(Effect.provide(logger))
    },
  )

  it('tells apart at compile time the queues whose services have the same shape', () => {
    // @ts-expect-error a root that provides PingedQueue alone leaves RepingedQueue unprovided
    PingedQueue.layer satisfies Layer.Layer<RepingedQueue, unknown, unknown>
  })

  it.effect(
    "is consumed by a worker that reports a body that does not decode and a handler's failure",
    () =>
      Effect.gen(function* () {
        const response = yield* QueueConsumer.make(PingedQueue, [
          QueueConsumer.on(Pinged, () => Effect.fail('boom')),
        ]).consume({
          Records: [
            { messageId: 'a', body: '{"_tag":"Pinged","chatId":"c1","messageId":"m1"}' },
            { messageId: 'b', body: '{"_tag":"Pinged","chatId":1}' },
          ],
        })

        assert.deepStrictEqual(response, {
          batchItemFailures: [{ itemIdentifier: 'a' }, { itemIdentifier: 'b' }],
        })
      }),
  )
})
