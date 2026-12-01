import * as AWS from '@alchemy.run/aws'

import { queueWorkers } from '@app-template/worker'

import {
  AnthropicAssistant,
  createWorkerInit,
  workerFunctionProps,
} from '#deployment/worker/worker.runtime'

/** The Lambda that runs the `user-message-created` queue's handlers. */
export class UserMessageCreatedWorker extends AWS.Lambda.Function<UserMessageCreatedWorker>()(
  'user-message-created-worker',
  { main: import.meta.url, ...workerFunctionProps },
  createWorkerInit(queueWorkers.userMessageCreated, AnthropicAssistant),
) {}

// Alchemy starts a Lambda from its entry's default export.
export default UserMessageCreatedWorker
