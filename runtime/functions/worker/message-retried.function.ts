import { MessageRetriedQueue } from '@app-template/application/chat'
import { WorkerHandlers } from '@app-template/worker'

import { createWorkerFunction } from '#runtime/functions/worker/worker.init'

/** The Lambda that runs the `message-retried` queue's handlers. */
export default class MessageRetriedWorker extends createWorkerFunction<MessageRetriedWorker>()(
  WorkerHandlers.queues[MessageRetriedQueue.queue.name],
  import.meta.url,
) {}
