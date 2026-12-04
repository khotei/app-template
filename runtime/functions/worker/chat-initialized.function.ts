import { queueWorkers } from '@app-template/worker'

import { createWorkerFunction } from '#runtime/functions/worker/worker.init'

/** The Lambda that runs the `chat-initialized` queue's handlers. */
export default class ChatInitializedWorker extends createWorkerFunction<ChatInitializedWorker>()(
  queueWorkers.chatInitialized,
  import.meta.url,
) {}
