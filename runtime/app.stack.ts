import * as AWS from '@alchemy.run/aws'
import type { Credentials } from '@distilled.cloud/aws/Credentials'
import type { Region } from '@distilled.cloud/aws/Region'
import * as Alchemy from 'alchemy'
import type * as Command from 'alchemy/Command'
import type { Provider } from 'alchemy/Provider'
import { Stage } from 'alchemy/Stage'
import { type Config, Effect, Layer, Record } from 'effect'
import type { HttpClient } from 'effect/http'

import { ResourceName } from '@app-template/kernel/aws'
import {
  AlchemyStage,
  type AppCompute,
  appCompute,
  type StageKind,
} from '@app-template/kernel/config'

import { Database } from '#runtime/resources/database.resource'
import { HostApps } from '#runtime/resources/host.resource'
import { Queues } from '#runtime/resources/queue.resource'
import { Attachments } from '#runtime/resources/s3.resource'
import { ApiSettings } from '#runtime/settings/api.settings'
import { WorkerSettings } from '#runtime/settings/worker.settings'

/** Where a stage's state lives, by its kind: AWS's store, or this tree's `.alchemy/`. */
const stateByKind = {
  deploy: () => AWS.state(),
  dev: () => Alchemy.localState(),
} as const satisfies Record<StageKind, () => Layer.Any>

/**
 * The stage's state store. The stage's kind tells them apart, not dev mode: the CLI's `destroy`
 * and `drift` run a floci stage in live mode.
 */
const StateByStage = Layer.unwrap(
  Effect.gen(function* () {
    const stage = yield* Stage
    return stateByKind[AlchemyStage.buildKind(stage)]()
  }),
)

/**
 * The Lambdas' files, imported when the stack runs them: imported at the top, they would load
 * the apps' code into the stack under `make dev` too, where `alchemy dev` plans the stack again on
 * a save of any file it loaded.
 */
const importFunctions = Effect.promise(() =>
  Promise.all([
    import('#runtime/functions/api.function'),
    import('#runtime/functions/web.function'),
    import('#runtime/functions/worker/worker.function'),
  ]),
)

/** The api, the web and the worker, each a Lambda, the web naming the api's URL. */
const CloudApps = Effect.gen(function* () {
  const [{ default: ApiFunction }, { default: WebFunction }, { WorkerFunctions }] =
    yield* importFunctions
  const workers = yield* Effect.all(WorkerFunctions).pipe(Effect.provide(WorkerSettings))
  const api = yield* ApiFunction.pipe(Effect.provide(ApiSettings))
  const web = yield* WebFunction
  // The web's URL cannot reach the api the same way: a `WebFunction` has no `precreate`, so
  // Alchemy refuses the cycle on a deploy that creates or replaces both, as a fresh stage does.
  yield* web.bind`Env(${api})`({ env: { API_URL: api.url } })

  return {
    webUrl: web.url,
    apiUrl: api.url,
    workerFunctions: Record.map(workers, (worker) => worker.functionName),
  }
})

/**
 * What a way of running the apps requires: the AWS providers, `Command.Dev`'s, and the AWS
 * client the processes read the database's secret with when the stack plans.
 */
type AppsServices =
  | AWS.Providers
  | Provider<Command.Dev>
  | Credentials
  | Region
  | HttpClient.HttpClient

/** How the stack runs the apps, by where `make` asks for them: the host or the cloud. */
const appsByCompute = {
  host: HostApps,
  cloud: CloudApps,
} as const satisfies Record<AppCompute, Effect.Effect<unknown, Config.ConfigError, AppsServices>>

export default Alchemy.Stack(
  ResourceName.project,
  {
    providers: AWS.providers(),
    state: StateByStage,
  },
  Effect.gen(function* () {
    const compute = yield* appCompute
    const queues = yield* Effect.all(Queues)
    const attachments = yield* Attachments
    const database = yield* Database
    const apps = yield* appsByCompute[compute]

    return {
      ...apps,
      queueUrls: Record.map(queues, (queue) => queue.queueUrl),
      bucketName: attachments.bucketName,
      databaseEndpoint: database.cluster.endpoint,
    }
  }),
)
