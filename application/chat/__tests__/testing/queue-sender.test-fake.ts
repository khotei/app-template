import { Effect } from 'effect'

import { QueueError } from '@app-template/packages/aws/queue'
import { layerQueuesTest } from '@app-template/packages/aws/queue/testing'

import { ChatQueues } from '#chat/infrastructure/chat.queue'

/** The chat's queue senders, which SQS refuses with "SQS is unavailable", once `before` has run. */
export const layerRefusingQueueTest = (before: Effect.Effect<void> = Effect.void) =>
  layerQueuesTest(ChatQueues, () =>
    before.pipe(
      Effect.andThen(Effect.fail(new QueueError({ cause: new Error('SQS is unavailable') }))),
    ),
  )
