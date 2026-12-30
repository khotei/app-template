import { Effect } from 'effect'

import { MessageQueue, QueueError, type QueueServices } from '@app-template/core-packages/aws/queue'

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
  MessageQueue.layerSends(chatQueues, ({ queueName }) =>
    Effect.succeed({
      send: () =>
        before.pipe(
          Effect.andThen(
            Effect.fail(
              new QueueError({ cause: new Error('SQS is unavailable'), queue: queueName }),
            ),
          ),
        ),
    }),
  )
