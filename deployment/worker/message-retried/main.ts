import * as AWS from '@alchemy.run/aws'

import { queueWorkers } from '@app-template/worker'

import {
  AnthropicAssistant,
  createWorkerInit,
  workerFunctionProps,
} from '#deployment/worker/worker.runtime'

/** The Lambda that runs the `message-retried` queue's handlers. */
export class MessageRetriedWorker extends AWS.Lambda.Function<MessageRetriedWorker>()(
  'message-retried-worker',
  { main: import.meta.url, ...workerFunctionProps },
  createWorkerInit(queueWorkers.messageRetried, AnthropicAssistant),
) {}

// Alchemy starts a Lambda from its entry's default export.
export default MessageRetriedWorker
