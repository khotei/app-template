import { assert, describe, it } from '@effect/vitest'
import { SQSService } from '@effect-aws/client-sqs'
import { Array as Arr, ConfigProvider, Context, Effect, Layer, Ref, Schema } from 'effect'

import type { QueueSender } from '@app-template/packages/aws/queue'

import { StageQueueSender } from '#kernel/aws/aws.client'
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
