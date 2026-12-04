import { Effect } from 'effect'

import { QueueError } from '@app-template/packages/aws/queue'
import { layerQueuesTest } from '@app-template/packages/aws/queue/testing'

import { ChatInitializedQueue } from '#chat/infrastructure/chat-initialized.queue'
import { MessageRetriedQueue } from '#chat/infrastructure/message-retried.queue'
import { UserMessageCreatedQueue } from '#chat/infrastructure/user-message-created.queue'

/** The chat's event queues, which a case doubles together (`recordMessages(chatQueues)`). */
export const chatQueues = [
  UserMessageCreatedQueue,
  ChatInitializedQueue,
  MessageRetriedQueue,
] as const

/** The chat's event queues, which SQS refuses with "SQS is unavailable", once `before` has run. */
export const layerRefusingQueueTest = (before: Effect.Effect<void> = Effect.void) =>
  layerQueuesTest(chatQueues, () =>
    before.pipe(
      Effect.andThen(Effect.fail(new QueueError({ cause: new Error('SQS is unavailable') }))),
    ),
  )
