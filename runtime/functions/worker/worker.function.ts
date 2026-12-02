import type { QueueName } from '@app-template/kernel/aws'

import ChatInitializedWorker from '#runtime/functions/worker/chat-initialized.function'
import MessageRetriedWorker from '#runtime/functions/worker/message-retried.function'
import UserMessageCreatedWorker from '#runtime/functions/worker/user-message-created.function'
import type { WorkerFunction } from '#runtime/functions/worker/worker.init'

/**
 * Each queue's worker Lambda, by the queue's name, which the Lambda's id carries: a queue with
 * none, or with another queue's Lambda, fails typecheck.
 */
export const WorkerFunctions = {
  'user-message-created': UserMessageCreatedWorker,
  'message-retried': MessageRetriedWorker,
  'chat-initialized': ChatInitializedWorker,
} satisfies { readonly [Name in QueueName]: WorkerFunction<Name> }
