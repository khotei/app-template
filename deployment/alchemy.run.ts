import * as AWS from '@alchemy.run/aws'
import * as Docker from '@alchemy.run/docker'
import * as Alchemy from 'alchemy'
import * as Command from 'alchemy/Command'
import * as Secrets from 'alchemy/Secrets'
import { Array as Arr, Config, ConfigProvider, Effect, Layer, Option, Record, Schema } from 'effect'

import { ResourceName } from '@app-template/kernel/aws'
import { nodeEnv, worktreeN } from '@app-template/kernel/config'

import { ApiProcess, ApiRuntime } from '#deployment/api/api.runtime'
import { buildPorts } from '#deployment/deployment-ports'
import { FlociImage } from '#deployment/platform/floci-image'
import { HostProcessProvider } from '#deployment/platform/host.resource'
import { Database } from '#deployment/postgres/postgres.resource'
import { Queues } from '#deployment/queue/queue.resource'
import { Attachments } from '#deployment/s3/s3.resource'
import { Collector } from '#deployment/telemetry/collector.resource'
import { FlociUi } from '#deployment/telemetry/floci-ui.resource'
import { WebDev } from '#deployment/web/web.resource'
import { WorkerProcess, WorkerRuntime } from '#deployment/worker/worker.runtime'

/** Where the processes run: `host`, as processes on this machine under `alchemy dev`. */
export const AppCompute = Config.Literals(['host'], 'APP_COMPUTE')

/**
 * The apps whose processes start under Bun's inspector, each on its own port:
 * `make dev INSPECT=<app>`, a comma list (`INSPECT=api,worker`) or `INSPECT=all`.
 */
export const Inspect = Config.Array(
  Schema.Literals(['api', 'worker', 'web', 'all']),
  'INSPECT',
).pipe(Config.option)

/**
 * The processes' settings, which an init binds to its process. They win over the CLI's own
 * environment, where Alchemy sets `NODE_ENV=production` on itself.
 */
const processConfig = ConfigProvider.fromUnknown({
  NODE_ENV: 'development',
  LOG_LEVEL: 'Info',
  LLM_REPLY_MODEL: 'claude-sonnet-5-5',
  LLM_TITLE_MODEL: 'claude-haiku-5-5',
  LLM_CHAT_CONTEXT_TOKENS_LIMIT: 1_000_000,
})

/** The apps' processes, whose inits read `processConfig`, as the root does for the web's. */
const Runtimes = Layer.mergeAll(ApiRuntime, WorkerRuntime).pipe(
  Layer.provideMerge(ConfigProvider.layerAdd(processConfig, { asPrimary: true })),
)

export default Alchemy.Stack(
  ResourceName.project,
  {
    providers: Layer.mergeAll(
      AWS.providers(),
      Command.providers(),
      Docker.providers(),
      HostProcessProvider(),
    ),
    state: Alchemy.localState(),
    // The CLI runs inside deployment/; the shell's variables still win over the file's.
    secrets: [Secrets.DotEnv({ path: '../.env' }), FlociImage],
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
    const attachments = yield* Attachments
    const database = yield* Database
    const stack = yield* Alchemy.Stack
    yield* Collector({ otlpPort: ports.otlp, logGroup: `/${ResourceName.project}/${stack.stage}` })
    yield* FlociUi(ports.flociUi)
    const api = yield* ApiProcess
    const apiDev = yield* Command.Dev('api-dev', {
      command: `${bunFor('api')} --watch platform/main.ts api`,
      env: api.processEnv,
      port: ports.api,
    })
    const worker = yield* WorkerProcess
    yield* Command.Dev('worker-dev', {
      command: `${bunFor('worker')} --watch platform/main.ts worker`,
      env: worker.processEnv,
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
      flociUiUrl: `http://localhost:${ports.flociUi}`,
      queueUrls: Record.map(queues, (queue) => queue.queueUrl),
      bucketName: attachments.bucketName,
      databaseEndpoint: database.endpointAddress,
    }
  }).pipe(Effect.provide(Runtimes)),
)
