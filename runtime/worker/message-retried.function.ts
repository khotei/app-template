import * as AWS from '@alchemy.run/aws'

import { queueWorkers } from '@app-template/worker'

import { createWorkerInit, workerFunctionProps } from '#runtime/worker/worker.init'

/** The Lambda that runs the `message-retried` queue's handlers. */
export default class MessageRetriedWorker extends AWS.Lambda.Function<MessageRetriedWorker>()(
  'message-retried-worker',
  { main: import.meta.url, ...workerFunctionProps },
  createWorkerInit(queueWorkers.messageRetried),
) {}
