import * as AWS from '@alchemy.run/aws'
import * as Alchemy from 'alchemy'
import { Effect } from 'effect'

import { ResourceName } from '@app-template/kernel/aws'

import { ChatInitializedWorkerTest } from '#deployment/__tests__/testing/e2e/worker/chat-initialized/main'
import { MessageRetriedWorkerTest } from '#deployment/__tests__/testing/e2e/worker/message-retried/main'
import { UserMessageCreatedWorkerTest } from '#deployment/__tests__/testing/e2e/worker/user-message-created/main'
import { AppConfig, createAppStack } from '#deployment/deployment-stack'

/**
 * The app's stack with workers whose assistant is scripted, deployed by the smoke test: no web
 * server and no secret.
 */
export default Alchemy.Stack(
  `${ResourceName.project}-smoke`,
  { providers: AWS.providers(), state: Alchemy.localState() },
  createAppStack({
    'user-message-created': UserMessageCreatedWorkerTest,
    'message-retried': MessageRetriedWorkerTest,
    'chat-initialized': ChatInitializedWorkerTest,
  }).pipe(Effect.provide(AppConfig)),
)
