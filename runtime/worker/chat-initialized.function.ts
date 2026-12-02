import * as AWS from '@alchemy.run/aws'

import { queueWorkers } from '@app-template/worker'

import { createWorkerInit, workerFunctionProps } from '#runtime/worker/worker.init'

const worker = queueWorkers.chatInitialized

/** The Lambda that runs the `chat-initialized` queue's handlers; its id carries the queue's name. */
export default class ChatInitializedWorker extends AWS.Lambda.Function<ChatInitializedWorker>()(
  `${worker.queue}-worker`,
  { main: import.meta.url, ...workerFunctionProps },
  createWorkerInit(worker),
) {}
