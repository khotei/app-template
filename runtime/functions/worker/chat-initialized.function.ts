import { ChatInitializedQueue } from '@app-template/application/chat'
import { WorkerHandlers } from '@app-template/worker'

import { createWorkerFunction } from '#runtime/functions/worker/worker.init'

/** The Lambda that runs the `chat-initialized` queue's handlers. */
export default class ChatInitializedWorker extends createWorkerFunction<ChatInitializedWorker>()(
  WorkerHandlers.queues[ChatInitializedQueue.queue.name],
  import.meta.url,
) {}
