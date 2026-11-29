import * as AWS from '@alchemy.run/aws'
import * as Alchemy from 'alchemy'
import * as Command from 'alchemy/Command'
import { Config, ConfigProvider, Effect, Layer, Record } from 'effect'

import { ResourceName } from '@app-template/kernel/aws'
import { worktreeN } from '@app-template/kernel/config'

import { ApiProcess, ApiRuntime } from '#deployment/api/api.runtime'
import { buildPorts } from '#deployment/deployment-ports'
import { HostProcessProvider } from '#deployment/platform/host.resource'
import { Database } from '#deployment/postgres/postgres.resource'
import { Queues } from '#deployment/queue/queue.resource'
import { Attachments } from '#deployment/s3/s3.resource'

/** Where the processes run: `host`, as processes on this machine under `alchemy dev`. */
export const AppCompute = Config.Literals(['host'], 'APP_COMPUTE')

/** The processes' settings, which an init binds to its process; a variable of the shell wins. */
const settings = ConfigProvider.fromUnknown({ NODE_ENV: 'development', LOG_LEVEL: 'Info' })

/** The apps' processes, whose inits read the settings. */
const Runtimes = ApiRuntime.pipe(Layer.provide(ConfigProvider.layerAdd(settings)))

export default Alchemy.Stack(
  ResourceName.project,
  {
    providers: Layer.mergeAll(AWS.providers(), Command.providers(), HostProcessProvider()),
    state: Alchemy.localState(),
  },
  Effect.gen(function* () {
    yield* AppCompute
    const ports = buildPorts(yield* worktreeN)

    const queues = yield* Effect.all(Queues)
    const attachments = yield* Attachments
    const database = yield* Database
    const api = yield* ApiProcess
    const apiDev = yield* Command.Dev('api-dev', {
      command: 'bun --watch platform/main.ts api',
      env: api.processEnv,
      port: ports.api,
    })

    return {
      apiUrl: apiDev.url,
      queueUrls: Record.map(queues, (queue) => queue.queueUrl),
      bucketName: attachments.bucketName,
      databaseEndpoint: database.endpointAddress,
    }
  }).pipe(Effect.provide(Runtimes)),
)
