import * as AWS from '@alchemy.run/aws'

import { queueWorkers } from '@app-template/worker'

import {
  AnthropicAssistant,
  createWorkerInit,
  workerFunctionProps,
} from '#deployment/worker/worker.runtime'

/** The Lambda that runs the `chat-initialized` queue's handlers. */
export class ChatInitializedWorker extends AWS.Lambda.Function<ChatInitializedWorker>()(
  'chat-initialized-worker',
  { main: import.meta.url, ...workerFunctionProps },
  createWorkerInit(queueWorkers.chatInitialized, AnthropicAssistant),
) {}

// Alchemy starts a Lambda from its entry's default export.
export default ChatInitializedWorker
