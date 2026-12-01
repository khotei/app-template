import * as AWS from '@alchemy.run/aws'
import * as Alchemy from 'alchemy'
import * as Command from 'alchemy/Command'
import * as Secrets from 'alchemy/Secrets'
import { Effect, Layer } from 'effect'

import { ResourceName } from '@app-template/kernel/aws'
import { nodeEnv } from '@app-template/kernel/config'

import { AppConfig, createAppStack, type WorkerFunctions } from '#deployment/deployment-stack'
import { WebDev } from '#deployment/web/web.resource'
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
    providers: Layer.mergeAll(AWS.providers(), Command.providers()),
    state: Alchemy.localState(),
    // The CLI runs inside deployment/; the shell's variables still win over the file's.
    secrets: [Secrets.DotEnv({ path: '../.env' })],
  },
  Effect.gen(function* () {
    const app = yield* createAppStack(workers)
    const webDev = yield* WebDev({ apiUrl: app.apiUrl, nodeEnv: yield* nodeEnv })

    return { webUrl: webDev.url, ...app }
  }).pipe(Effect.provide(AppConfig)),
)
