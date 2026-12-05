import { assert, describe, it } from '@effect/vitest'
import { SQSService } from '@effect-aws/client-sqs'
import {
  Array as Arr,
  Cause,
  Config,
  ConfigProvider,
  type Context,
  Effect,
  Layer,
  Ref,
  Schema,
} from 'effect'

import { recordLogs } from '@app-template/packages/testing'

import { EventQueue } from '#aws/queue/event-queue'
import { QueueError } from '#aws/queue/queue-error'
import { QueueWorker } from '#aws/queue/queue-worker'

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

const queueUrl = 'http://sqs.test/000000000000/pinged'

/** `PingedQueue` at `queueUrl` over a mock of SQS that answers `sendMessage` alone. */
const layerPingedQueueTest = (
  sendMessage: Context.Service.Shape<typeof SQSService>['sendMessage'],
) => PingedQueue.layer(queueUrl).pipe(Layer.provide(Layer.mock(SQSService, { sendMessage })))

const pinged = new Pinged({ chatId: 'c1', messageId: 'm1' })

describe('EventQueue', () => {
  it.effect(
    'sends the event, encoded by its schema, to the queue at the URL its layer is given',
    () =>
      Effect.gen(function* () {
        const sent = yield* Ref.make<ReadonlyArray<unknown>>([])

        yield* Effect.gen(function* () {
          const queue = yield* PingedQueue
          yield* queue.send(pinged)
        }).pipe(
          Effect.provide(
            layerPingedQueueTest((request) =>
              Ref.update(sent, (all) => Arr.append(all, request)).pipe(
                Effect.as({ $metadata: {} }),
              ),
            ),
          ),
        )

        assert.deepStrictEqual(yield* Ref.get(sent), [
          { QueueUrl: queueUrl, MessageBody: '{"_tag":"Pinged","chatId":"c1","messageId":"m1"}' },
        ])
      }),
  )

  it.effect('sends the event to the queue at the URL its config names', () =>
    Effect.gen(function* () {
      const sent = yield* Ref.make<ReadonlyArray<unknown>>([])
      const sendMessage = (request: unknown) =>
        Ref.update(sent, Arr.append(request)).pipe(Effect.as({ $metadata: {} }))

      yield* Effect.gen(function* () {
        const queue = yield* PingedQueue
        yield* queue.send(pinged)
      }).pipe(
        Effect.provide(
          PingedQueue.layerConfig(Config.String('PINGED_QUEUE_URL')).pipe(
            Layer.provide([
              Layer.mock(SQSService, { sendMessage }),
              ConfigProvider.layer(ConfigProvider.fromUnknown({ PINGED_QUEUE_URL: queueUrl })),
            ]),
          ),
        ),
      )

      assert.deepStrictEqual(yield* Ref.get(sent), [
        { QueueUrl: queueUrl, MessageBody: '{"_tag":"Pinged","chatId":"c1","messageId":"m1"}' },
      ])
    }),
  )

  it.effect('sends the event, encoded by its schema, through the function its layer is over', () =>
    Effect.gen(function* () {
      const sent = yield* Ref.make<ReadonlyArray<string>>([])

      yield* Effect.gen(function* () {
        const queue = yield* PingedQueue
        yield* queue.send(pinged)
      }).pipe(
        Effect.provide(
          PingedQueue.layerOver((MessageBody) => Ref.update(sent, Arr.append(MessageBody))),
        ),
      )

      assert.deepStrictEqual(yield* Ref.get(sent), [
        '{"_tag":"Pinged","chatId":"c1","messageId":"m1"}',
      ])
    }),
  )

  it.effect("fails a send SQS refuses with its QueueError, logged under the event's ids", () => {
    const { logs, layer: logger } = recordLogs('queue', 'chatId', 'messageId')
    return Effect.gen(function* () {
      const refusal = new Cause.TimeoutError('refused')

      const error = yield* Effect.gen(function* () {
        const queue = yield* PingedQueue
        return yield* queue.send(pinged)
      }).pipe(Effect.provide(layerPingedQueueTest(() => Effect.fail(refusal))), Effect.flip)

      assert.instanceOf(error, QueueError)
      assert.strictEqual(error.cause, refusal)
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
  })

  it('tells apart at compile time the queues whose services have the same shape', () => {
    // @ts-expect-error a root that provides PingedQueue alone leaves RepingedQueue unprovided
    PingedQueue.layerOver(() => Effect.void) satisfies Layer.Layer<RepingedQueue, unknown, unknown>
  })

  it.effect(
    "is consumed by a worker that reports a body that does not decode and a handler's failure",
    () =>
      Effect.gen(function* () {
        const response = yield* QueueWorker.make(PingedQueue, [
          QueueWorker.on(Pinged, () => Effect.fail('boom')),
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
