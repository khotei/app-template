import * as AWS from '@alchemy.run/aws'

import { queueWorkers } from '@app-template/worker'

import { createWorkerInit, workerFunctionProps } from '#runtime/worker/worker.init'

/** The Lambda that runs the `chat-initialized` queue's handlers. */
export default class ChatInitializedWorker extends AWS.Lambda.Function<ChatInitializedWorker>()(
  'chat-initialized-worker',
  { main: import.meta.url, ...workerFunctionProps },
  createWorkerInit(queueWorkers.chatInitialized),
) {}
