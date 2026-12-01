import * as AWS from '@alchemy.run/aws'

import { queueWorkers } from '@app-template/worker'

import { ChatAssistantTest } from '#deployment/__tests__/testing/e2e/chat-assistant.test-fake'
import { createWorkerInit, workerFunctionProps } from '#deployment/worker/worker.runtime'

/** The smoke stack's Lambda of the `chat-initialized` queue, its assistant scripted. */
export class ChatInitializedWorkerTest extends AWS.Lambda.Function<ChatInitializedWorkerTest>()(
  'chat-initialized-worker',
  { main: import.meta.url, ...workerFunctionProps },
  createWorkerInit(queueWorkers.chatInitialized, ChatAssistantTest),
) {}

// Alchemy starts a Lambda from its entry's default export.
export default ChatInitializedWorkerTest
