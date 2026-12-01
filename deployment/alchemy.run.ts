import * as AWS from '@alchemy.run/aws'
import * as Alchemy from 'alchemy'
import * as Command from 'alchemy/Command'
import * as Secrets from 'alchemy/Secrets'
import { ConfigProvider, Effect, Layer, Record } from 'effect'

import { type QueueName, ResourceName } from '@app-template/kernel/aws'
import { nodeEnv } from '@app-template/kernel/config'

import { ApiFunction } from '#deployment/api/main'
import { Database } from '#deployment/postgres/postgres.resource'
import { Queues } from '#deployment/queue/queue.resource'
import { Attachments } from '#deployment/s3/s3.resource'
import { WebDev } from '#deployment/web/web.resource'
import { ChatInitializedWorker } from '#deployment/worker/chat-initialized/main'
import { MessageRetriedWorker } from '#deployment/worker/message-retried/main'
import { UserMessageCreatedWorker } from '#deployment/worker/user-message-created/main'

/**
 * The apps' settings, which an init binds to its Lambda. They win over the CLI's own environment,
 * where Alchemy sets `NODE_ENV=production` on itself.
 */
const AppConfig = ConfigProvider.layerAdd(
  ConfigProvider.fromUnknown({
    NODE_ENV: 'development',
    LOG_LEVEL: 'Info',
    LLM_REPLY_MODEL: 'claude-sonnet-5-5',
    LLM_TITLE_MODEL: 'claude-haiku-5-5',
    LLM_CHAT_CONTEXT_TOKENS_LIMIT: 1_000_000,
  }),
  { asPrimary: true },
)

/** Each queue's worker Lambda, by the queue's name: a queue with none fails typecheck. */
const WorkerFunctions = {
  'user-message-created': UserMessageCreatedWorker,
  'message-retried': MessageRetriedWorker,
  'chat-initialized': ChatInitializedWorker,
} satisfies Record<QueueName, Effect.Effect<AWS.Lambda.Function, never, AWS.Providers>>

export default Alchemy.Stack(
  ResourceName.project,
  {
    providers: Layer.mergeAll(AWS.providers(), Command.providers()),
    state: Alchemy.localState(),
    // The CLI runs inside deployment/; the shell's variables still win over the file's.
    secrets: [Secrets.DotEnv({ path: '../.env' })],
  },
  Effect.gen(function* () {
    const queues = yield* Effect.all(Queues)
    const workers = yield* Effect.all(WorkerFunctions)
    const attachments = yield* Attachments
    const database = yield* Database
    const api = yield* ApiFunction
    const webDev = yield* WebDev({ apiUrl: api.url, nodeEnv: yield* nodeEnv })

    return {
      webUrl: webDev.url,
      apiUrl: api.url,
      queueUrls: Record.map(queues, (queue) => queue.queueUrl),
      workerFunctions: Record.map(workers, (worker) => worker.functionName),
      bucketName: attachments.bucketName,
      databaseEndpoint: database.endpointAddress,
    }
  }).pipe(Effect.provide(AppConfig)),
)
