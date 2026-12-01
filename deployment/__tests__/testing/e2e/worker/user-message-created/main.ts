import * as AWS from '@alchemy.run/aws'

import { queueWorkers } from '@app-template/worker'

import { ChatAssistantTest } from '#deployment/__tests__/testing/e2e/chat-assistant.test-fake'
import { createWorkerInit, workerFunctionProps } from '#deployment/worker/worker.runtime'

/** The smoke stack's Lambda of the `user-message-created` queue, its assistant scripted. */
export class UserMessageCreatedWorkerTest extends AWS.Lambda.Function<UserMessageCreatedWorkerTest>()(
  'user-message-created-worker',
  { main: import.meta.url, ...workerFunctionProps },
  createWorkerInit(queueWorkers.userMessageCreated, ChatAssistantTest),
) {}

// Alchemy starts a Lambda from its entry's default export.
export default UserMessageCreatedWorkerTest
