import { Effect } from 'effect'

import { QueueError, type QueueServices } from '@app-template/packages/aws/queue'
import { layerMessageQueueTest } from '@app-template/packages/aws/queue/testing'

import {
  ChatInitializedQueue,
  MessageRetriedQueue,
  UserMessageCreatedQueue,
} from '#chat/infrastructure/chat-queue.messages'

/** The queues the chat's services send to, whose sends a case doubles. */
export const chatQueues = [
  UserMessageCreatedQueue,
  MessageRetriedQueue,
  ChatInitializedQueue,
] as const

/** The services of `chatQueues`, their sends. */
export type ChatQueueServices = QueueServices<typeof chatQueues>

/** The chat's queues, which SQS refuses with "SQS is unavailable", once `before` has run. */
export const layerRefusingQueueTest = (before: Effect.Effect<void> = Effect.void) =>
  layerMessageQueueTest(chatQueues, () =>
    before.pipe(
      Effect.andThen(Effect.fail(new QueueError({ cause: new Error('SQS is unavailable') }))),
    ),
  )
