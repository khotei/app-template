import * as AWS from '@alchemy.run/aws'

import { queueWorkers } from '@app-template/worker'

import { createWorkerInit, workerFunctionProps } from '#runtime/worker/worker.init'

const worker = queueWorkers.messageRetried

/** The Lambda that runs the `message-retried` queue's handlers; its id carries the queue's name. */
export default class MessageRetriedWorker extends AWS.Lambda.Function<MessageRetriedWorker>()(
  `${worker.queue}-worker`,
  { main: import.meta.url, ...workerFunctionProps },
  createWorkerInit(worker),
) {}
