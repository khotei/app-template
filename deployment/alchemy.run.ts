import * as AWS from '@alchemy.run/aws'
import * as Alchemy from 'alchemy'
import * as Command from 'alchemy/Command'
import * as Secrets from 'alchemy/Secrets'
import { Array as Arr, Config, ConfigProvider, Effect, Layer, Option, Record, Schema } from 'effect'

import { type QueueName, ResourceName } from '@app-template/kernel/aws'
import { nodeEnv, worktreeN } from '@app-template/kernel/config'

import { ApiProcess, ApiRuntime } from '#deployment/api/api.runtime'
import { buildPorts } from '#deployment/deployment-ports'
import { HostProcessProvider } from '#deployment/platform/host.resource'
import { Database } from '#deployment/postgres/postgres.resource'
import { Queues } from '#deployment/queue/queue.resource'
import { Attachments } from '#deployment/s3/s3.resource'
import { WebDev } from '#deployment/web/web.resource'
import { ChatInitializedWorker } from '#deployment/worker/chat-initialized/main'
import { MessageRetriedWorker } from '#deployment/worker/message-retried/main'
import { UserMessageCreatedWorker } from '#deployment/worker/user-message-created/main'

/** Where the processes run: `host`, as processes on this machine under `alchemy dev`. */
export const AppCompute = Config.Literals(['host'], 'APP_COMPUTE')

/**
 * The apps whose processes start under Bun's inspector, each on its own port:
 * `make dev INSPECT=<app>`, a comma list (`INSPECT=api,web`) or `INSPECT=all`.
 */
export const Inspect = Config.Array(Schema.Literals(['api', 'web', 'all']), 'INSPECT').pipe(
  Config.option,
)

/**
 * The apps' settings, which an init binds to its process or Lambda. They win over the CLI's own
 * environment, where Alchemy sets `NODE_ENV=production` on itself.
 */
const processConfig = ConfigProvider.fromUnknown({
  NODE_ENV: 'development',
  LOG_LEVEL: 'Info',
  LLM_REPLY_MODEL: 'claude-sonnet-5-5',
  LLM_TITLE_MODEL: 'claude-haiku-5-5',
  LLM_CHAT_CONTEXT_TOKENS_LIMIT: 1_000_000,
})

/** Each queue's worker Lambda, by the queue's name: a queue with none fails typecheck. */
const WorkerFunctions = {
  'user-message-created': UserMessageCreatedWorker,
  'message-retried': MessageRetriedWorker,
  'chat-initialized': ChatInitializedWorker,
} satisfies Record<QueueName, Effect.Effect<AWS.Lambda.Function, never, AWS.Providers>>

/** The apps' runtimes, whose inits read `processConfig`, as the root does for the web's. */
const Runtimes = ApiRuntime.pipe(
  Layer.provideMerge(ConfigProvider.layerAdd(processConfig, { asPrimary: true })),
)

export default Alchemy.Stack(
  ResourceName.project,
  {
    providers: Layer.mergeAll(AWS.providers(), Command.providers(), HostProcessProvider()),
    state: Alchemy.localState(),
    // The CLI runs inside deployment/; the shell's variables still win over the file's.
    secrets: [Secrets.DotEnv({ path: '../.env' })],
  },
  Effect.gen(function* () {
    yield* AppCompute
    const ports = buildPorts(yield* worktreeN)
    const inspect = yield* Inspect
    const bunFor = (app: keyof typeof ports.inspect) =>
      Option.exists(inspect, (apps) => Arr.contains(apps, app) || Arr.contains(apps, 'all'))
        ? `bun --inspect=localhost:${ports.inspect[app]}`
        : 'bun'

    const queues = yield* Effect.all(Queues)
    const workers = yield* Effect.all(WorkerFunctions)
    const attachments = yield* Attachments
    const database = yield* Database
    const api = yield* ApiProcess
    const apiDev = yield* Command.Dev('api-dev', {
      command: `${bunFor('api')} --watch platform/main.ts api`,
      env: api.processEnv,
      port: ports.api,
    })
    const webNodeEnv = yield* nodeEnv
    const webDev = yield* WebDev({
      bun: bunFor('web'),
      apiPort: ports.api,
      webPort: ports.web,
      nodeEnv: webNodeEnv,
    })

    return {
      webUrl: webDev.url,
      apiUrl: apiDev.url,
      queueUrls: Record.map(queues, (queue) => queue.queueUrl),
      workerFunctions: Record.map(workers, (worker) => worker.functionName),
      bucketName: attachments.bucketName,
      databaseEndpoint: database.endpointAddress,
    }
  }).pipe(Effect.provide(Runtimes)),
)
