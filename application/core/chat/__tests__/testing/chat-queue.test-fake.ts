import { Effect } from 'effect'

import { QueueError, type QueueServices } from '@app-template/packages/aws/queue'
import { layerMessageQueueTest } from '@app-template/packages/aws/queue/testing'

import {
  ChatInitializedQueue,
  MessageRetriedQueue,
  UserMessageCreatedQueue,
} from '#chat/infra/queues/chat.queues'

/** A fixture: the queues the chat's services send to, whose sends a case doubles. */
export const chatQueues = [
  UserMessageCreatedQueue,
  MessageRetriedQueue,
  ChatInitializedQueue,
] as const

export type ChatQueueServices = QueueServices<typeof chatQueues>

/**
 * A stub of the chat's queues, which SQS refuses with "SQS is unavailable", once `before` has run.
 */
export const layerRefusingQueueTest = (before: Effect.Effect<void> = Effect.void) =>
  layerMessageQueueTest(chatQueues, () =>
    before.pipe(
      Effect.andThen(
        Effect.fail(
          new QueueError({
            cause: new Error('SQS is unavailable'),
            queue: UserMessageCreatedQueue.queueName,
          }),
        ),
      ),
    ),
  )
