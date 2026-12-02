import { assert, describe, it } from '@effect/vitest'
import { SQSService } from '@effect-aws/client-sqs'
import { Array as Arr, ConfigProvider, Context, Effect, Layer, Ref, Schema } from 'effect'

import { type QueueSender, QueueWorker } from '@app-template/packages/aws/queue'

import { StageQueueReceiver, StageQueueSender } from '#kernel/aws/aws.client'
import { resources } from '#kernel/aws/resources/resources'

/** A queue's sender, as a module declares one per queue. */
class SampleQueue extends Context.Service<SampleQueue, QueueSender<{ readonly chatId: string }>>()(
  '@app-template/kernel/aws/__tests__/SampleQueue',
) {
  static readonly queue = {
    name: resources.queues.userMessageCreated.name,
    schema: Schema.Struct({ chatId: Schema.String }),
  }
}

const queueUrl = 'http://sqs.test/000000000000/app-template-user-message-created-a1b2'

describe('StageQueueSender.layerUrl', () => {
  it.effect('sends to the queue at the URL its setting names, asking SQS for no URL', () =>
    Effect.gen(function* () {
      const sent = yield* Ref.make<ReadonlyArray<string | undefined>>([])
      const sqs = Layer.mock(SQSService, {
        sendMessage: ({ QueueUrl }) =>
          Ref.update(sent, Arr.append(QueueUrl)).pipe(Effect.as({ $metadata: {} })),
      })

      yield* Effect.gen(function* () {
        const sender = yield* SampleQueue
        yield* sender.send({ chatId: 'c1' })
      }).pipe(
        Effect.provide(StageQueueSender.layerUrl(SampleQueue)),
        Effect.provide([
          sqs,
          ConfigProvider.layer(
            ConfigProvider.fromUnknown({ USER_MESSAGE_CREATED_QUEUE_URL: queueUrl }),
          ),
        ]),
      )

      assert.deepStrictEqual(yield* Ref.get(sent), [queueUrl])
    }),
  )
})

describe('StageQueueReceiver.pollUrl', () => {
  it.effect('runs the worker on each batch of the queue at the URL its setting names', () =>
    Effect.gen(function* () {
      const asked = yield* Ref.make<ReadonlyArray<string | undefined>>([])
      const handled = yield* Ref.make<ReadonlyArray<string>>([])
      const batches = yield* Ref.make([
        [{ MessageId: 'm1', ReceiptHandle: 'r1', Body: '{"chatId":"c1"}' }],
      ])
      const sqs = Layer.mock(SQSService, {
        receiveMessage: ({ QueueUrl }) =>
          Ref.update(asked, Arr.append(QueueUrl)).pipe(
            Effect.andThen(Ref.modify(batches, (left) => [Arr.head(left), Arr.drop(left, 1)])),
            Effect.flatMap(Effect.fromOption),
            Effect.orDie,
            Effect.map((Messages) => ({ Messages, $metadata: {} })),
          ),
        deleteMessageBatch: ({ QueueUrl }) =>
          Ref.update(asked, Arr.append(QueueUrl)).pipe(
            Effect.as({ Successful: [], Failed: [], $metadata: {} }),
          ),
      })
      const worker = QueueWorker.make(SampleQueue, {
        record: ({ chatId }) => Ref.update(handled, Arr.append(chatId)),
      })

      yield* StageQueueReceiver.pollUrl(worker).pipe(
        Effect.exit,
        Effect.provide([
          sqs,
          ConfigProvider.layer(
            ConfigProvider.fromUnknown({ USER_MESSAGE_CREATED_QUEUE_URL: queueUrl }),
          ),
        ]),
      )

      assert.deepStrictEqual(yield* Ref.get(handled), ['c1'])
      assert.deepStrictEqual(yield* Ref.get(asked), [queueUrl, queueUrl, queueUrl])
    }),
  )
})
