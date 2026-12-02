import * as AWS from '@alchemy.run/aws'

import { queueWorkers } from '@app-template/worker'

import { createWorkerInit, workerFunctionProps } from '#runtime/worker/worker.init'

/** The Lambda that runs the `user-message-created` queue's handlers. */
export default class UserMessageCreatedWorker extends AWS.Lambda.Function<UserMessageCreatedWorker>()(
  'user-message-created-worker',
  { main: import.meta.url, ...workerFunctionProps },
  createWorkerInit(queueWorkers.userMessageCreated),
) {}
