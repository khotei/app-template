import * as AWS from '@alchemy.run/aws'

import { queueWorkers } from '@app-template/worker'

import { createWorkerInit, workerFunctionProps } from '#runtime/worker/worker.init'

const worker = queueWorkers.userMessageCreated

/** The Lambda that runs the `user-message-created` queue's handlers; its id carries the queue's name. */
export default class UserMessageCreatedWorker extends AWS.Lambda.Function<UserMessageCreatedWorker>()(
  `${worker.queue}-worker`,
  { main: import.meta.url, ...workerFunctionProps },
  createWorkerInit(worker),
) {}
