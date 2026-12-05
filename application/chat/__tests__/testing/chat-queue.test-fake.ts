import { Effect } from 'effect'

import { QueueError } from '@app-template/packages/aws/queue'
import { layerQueueTest } from '@app-template/packages/aws/queue/testing'

import { ChatEventQueue } from '#chat/infrastructure/chat-event.queue'

/** The chat's event queue, which SQS refuses with "SQS is unavailable", once `before` has run. */
export const layerRefusingQueueTest = (before: Effect.Effect<void> = Effect.void) =>
  layerQueueTest(ChatEventQueue, () =>
    before.pipe(
      Effect.andThen(Effect.fail(new QueueError({ cause: new Error('SQS is unavailable') }))),
    ),
  )
