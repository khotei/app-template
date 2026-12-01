import * as AWS from '@alchemy.run/aws'
import * as Alchemy from 'alchemy'
import * as Secrets from 'alchemy/Secrets'
import { Effect } from 'effect'

import { ResourceName } from '@app-template/kernel/aws'

import { AppConfig, createAppStack, type WorkerFunctions } from '#deployment/deployment-stack'
import { ChatInitializedWorker } from '#deployment/worker/chat-initialized/main'
import { MessageRetriedWorker } from '#deployment/worker/message-retried/main'
import { UserMessageCreatedWorker } from '#deployment/worker/user-message-created/main'

const workers = {
  'user-message-created': UserMessageCreatedWorker,
  'message-retried': MessageRetriedWorker,
  'chat-initialized': ChatInitializedWorker,
} satisfies WorkerFunctions

export default Alchemy.Stack(
  ResourceName.project,
  {
    providers: AWS.providers(),
    state: Alchemy.localState(),
    // The CLI runs inside deployment/; the shell's variables still win over the file's.
    secrets: [Secrets.DotEnv({ path: '../.env' })],
  },
  createAppStack(workers).pipe(Effect.provide(AppConfig)),
)
