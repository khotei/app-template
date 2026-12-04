import { assert, describe, it } from '@effect/vitest'
import { SQSService } from '@effect-aws/client-sqs'
import { Array as Arr, ConfigProvider, Effect, Layer, Ref, Schema } from 'effect'

import { QueueWorker } from '@app-template/packages/aws/queue'

import { resources } from '#kernel/aws/resources/resources'
import { StageQueueReceiver } from '#kernel/aws/stage-queue-receiver'

/** A queue's message, as an event's queue defines it. */
const sampleMessage = {
  queue: {
    name: resources.queues.userMessageCreated.name,
    schema: Schema.Struct({ chatId: Schema.String }),
  },
}

const queueUrl = 'http://sqs.test/000000000000/app-template-user-message-created-a1b2'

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
          Ref.update(asked, (all) => Arr.append(all, QueueUrl)).pipe(
            Effect.andThen(Ref.modify(batches, (left) => [Arr.head(left), Arr.drop(left, 1)])),
            Effect.flatMap((found) => Effect.fromOption(found)),
            Effect.orDie,
            Effect.map((Messages) => ({ Messages, $metadata: {} })),
          ),
        deleteMessageBatch: ({ QueueUrl }) =>
          Ref.update(asked, (all) => Arr.append(all, QueueUrl)).pipe(
            Effect.as({ Successful: [], Failed: [], $metadata: {} }),
          ),
      })
      const worker = QueueWorker.make(sampleMessage, {
        record: ({ chatId }) => Ref.update(handled, (all) => Arr.append(all, chatId)),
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
