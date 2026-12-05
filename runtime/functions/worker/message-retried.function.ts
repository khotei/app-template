import { queueWorkers } from '@app-template/worker'

import { createWorkerFunction } from '#runtime/functions/worker/worker.init'

/** The Lambda that runs the `message-retried` queue's handlers. */
export default class MessageRetriedWorker extends createWorkerFunction<MessageRetriedWorker>()(
  queueWorkers.messageRetried,
  import.meta.url,
) {}
