import { UserMessageCreatedQueue } from '@app-template/application/chat'
import { WorkerHandlers } from '@app-template/worker'

import { createWorkerFunction } from '#runtime/functions/worker/worker.init'

/** The Lambda that runs the `user-message-created` queue's handlers. */
export default class UserMessageCreatedWorker extends createWorkerFunction<UserMessageCreatedWorker>()(
  WorkerHandlers.queues[UserMessageCreatedQueue.queue.name],
  import.meta.url,
) {}
