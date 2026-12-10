import { Effect } from 'effect'

import { QueueError } from '@app-template/packages/aws/queue'
import { layerMessageQueueTest } from '@app-template/packages/aws/queue/testing'

import { ChatMessageQueue } from '#chat/infrastructure/chat-queue.messages'

/** The chat's event queue, which SQS refuses with "SQS is unavailable", once `before` has run. */
export const layerRefusingQueueTest = (before: Effect.Effect<void> = Effect.void) =>
  layerMessageQueueTest(ChatMessageQueue, () =>
    before.pipe(
      Effect.andThen(Effect.fail(new QueueError({ cause: new Error('SQS is unavailable') }))),
    ),
  )
