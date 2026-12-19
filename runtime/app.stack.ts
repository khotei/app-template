import * as AWS from '@alchemy.run/aws'
import * as Alchemy from 'alchemy'
import * as Command from 'alchemy/Command'
import * as Output from 'alchemy/Output'
import { Array as Arr, Config, Effect, Layer, Path, type Record, Redacted, Schema } from 'effect'

import { AlchemyStage, type AppMode, type StageKind } from '@app-template/kernel/config'
import { AppQueues } from '@app-template/queues'

import { WebSite } from '#runtime/apps/web.app'
import { AppEnvResource } from '#runtime/common/app-env'
import { CurrentStage } from '#runtime/common/current-stage'
import { projectName } from '#runtime/common/resource-name'
import { Database } from '#runtime/resources/database.resource'
import { SQSQueue } from '#runtime/templates/sqs-queue.template'

/** The deployed api's Function URL, decoded as the stack reads it: a deploy that got none dies. */
const ApiUrl = Schema.String.annotate({ identifier: 'the api URL' })

/** Where a stage's state lives, by its kind: AWS's state store, or this tree's `.alchemy/`. */
const stateByKind = {
  deploy: () => AWS.state(),
  dev: () => Alchemy.localState(),
} as const satisfies Record<StageKind, () => Layer.Any>

/** How the stack runs the apps: a tree's stage by its `APP_MODE`, a deploy's as a deploy. */
type AppShape = AppMode | 'deploy'

/**
 * The shape by the stage's kind, not by dev mode: `drift`, which the scripts run before `dev`,
 * plans a floci stage outside it, and must plan the shape `dev` runs.
 */
const shapeByKind = {
  deploy: Config.succeed('deploy' as const),
  dev: AlchemyStage.config.APP_MODE,
} as const satisfies Record<StageKind, Config.Config<AppShape>>

/**
 * The resources every shape declares, and what their consumers read of them, by kind, then role,
 * as the stack's outputs are.
 */
const Resources = Effect.gen(function* () {
  const database = yield* Database
  const queues = yield* Effect.all(
    AppQueues.queues.map((queue) =>
      SQSQueue(queue).pipe(
        Effect.map(({ queueUrl }) => ({ name: queue.queueName, url: queueUrl })),
      ),
    ),
  )

  return {
    databases: { app: { url: database.url, endpoint: database.cluster.endpoint } },
    queues,
  }
})

type Resources = Effect.Success<typeof Resources>

type AppDatabase = Resources['databases']['app']

/**
 * What the stack's outputs show of the app's database, by the stage's kind: a tree's stage its
 * URL in full, to connect and run queries while debugging; a deploy its endpoint alone, so the
 * master password never reaches its outputs or CI's log.
 */
const databaseOutputByKind = {
  dev: ({ url, endpoint }: AppDatabase) => ({
    url: url.pipe(Output.map(Redacted.value)),
    endpoint,
  }),
  deploy: ({ endpoint }: AppDatabase) => ({ endpoint }),
} as const satisfies Record<StageKind, (database: AppDatabase) => unknown>

/**
 * `dev`: the api and the worker as processes, each a `Command.Dev` of its entry under
 * `bun --watch` with Bun's inspector on its own port of the tree's and a fixed path, so its address
 * holds across the restart a save makes, over the root's `.env` (the worker's Anthropic key),
 * which Bun reads only when named (`bunfig.toml`'s `env = false`), and the record of settings
 * `.alchemy/app.env` holds too; the web's Vite proxies `/api` to the api's process. The entries are named, never
 * imported: `alchemy dev` plans again on a save of a file the stack loaded, and in this shape it
 * loads no app.
 *
 * WORKAROUND(no issue): Alchemy splits a command on whitespace, so each runs from its app's folder
 * by a relative path, as a tree's folder may hold a space; it goes when a command takes an
 * argument list.
 */
const AppsDev = Effect.fn('AppsDev')(function* (resources: Resources) {
  const { env, ports, apiUrl, path } = yield* AppEnvResource.write(resources)
  const { resolve } = yield* Path.Path
  const bun = 'bun --env-file=../../.env --watch'

  yield* Command.Dev('api-dev', {
    command: `${bun} --inspect=localhost:${ports.apiInspector}/api api.main.ts`,
    cwd: resolve(import.meta.dir, '../apps/api'),
    port: ports.api,
    env,
  })
  yield* Command.Dev('workers-dev', {
    command: `${bun} --inspect=localhost:${ports.workersInspector}/workers workers.main.ts`,
    cwd: resolve(import.meta.dir, '../apps/workers'),
    env,
  })
  const site = yield* WebSite({ apiUrl })

  return { apps: { web: { url: site.url }, api: { url: apiUrl } }, files: { appEnv: { path } } }
})

/**
 * `local`: the resources and the record of settings in `.alchemy/app.env` alone; the developer
 * starts the api, the workers and the web by hand (`make api-dev`, `make workers-dev`,
 * `make web-dev`), each under a debugger or not, on the addresses this returns.
 */
const AppsLocal = Effect.fn('AppsLocal')(function* (resources: Resources) {
  const { ports, apiUrl, path } = yield* AppEnvResource.write(resources)
  return {
    apps: { web: { url: `http://localhost:${ports.web}/` }, api: { url: apiUrl } },
    files: { appEnv: { path } },
  }
})

/**
 * `stack` and a deploy: the worker and the api as Lambdas, each binding the resources it reads in
 * its own init, and the web's site, which serves the web and the api on one origin.
 *
 * WORKAROUND(no issue): their classes are imported here alone, dynamically, as `alchemy dev` plans
 * again on a save of any file the stack loaded: a static import would re-plan every save in `dev`
 * and `local`. It goes when `alchemy dev` watches only what a shape declares.
 */
const AppsLambda = Effect.fn('AppsLambda')(function* (_: Resources) {
  const { workerFunctions } = yield* Effect.promise(() => import('#runtime/apps/workers.app'))
  const { default: ApiFunction } = yield* Effect.promise(() => import('#runtime/apps/api.app'))
  const workers = yield* Effect.all(workerFunctions)
  const api = yield* ApiFunction
  // WORKAROUND(no issue): decoded, as the api's props ask for a Function URL, which Alchemy types
  // `string | undefined` whatever the props; the decode goes when the type follows them.
  const apiUrl = api.functionUrl.pipe(
    Output.mapEffect((url) => Schema.decodeUnknownEffect(ApiUrl)(url).pipe(Effect.orDie)),
  )
  const site = yield* WebSite({ apiUrl })

  return {
    apps: {
      web: { url: site.url },
      api: { url: apiUrl },
      workers: Arr.map(workers, ({ functionName }) => functionName),
    },
  }
})

/** The apps by the shape the stage runs. */
const appsByShape = {
  dev: AppsDev,
  local: AppsLocal,
  stack: AppsLambda,
  deploy: AppsLambda,
} as const satisfies Record<AppShape, unknown>

/**
 * The app's one stack: the resources, declared once, then the apps by the stage's shape. A tree's
 * stage runs it under `make app-start MODE=dev|local|stack` in floci, `prod` and `pr-<n>` under
 * `make app-deploy` on AWS. A switch of shape on one stage replaces the apps' rows alone: the
 * resources, whose props no shape changes, keep their data.
 */
export default Alchemy.Stack(
  projectName,
  {
    providers: Layer.mergeAll(AWS.providers(), AppEnvResource.provider()),
    /*
     * The stage's state store, by its kind, not by dev mode: the CLI's `destroy` and `drift` run
     * a floci stage in live mode.
     */
    state: Layer.unwrap(
      Effect.gen(function* () {
        const buildState = yield* CurrentStage.pick(stateByKind)
        return buildState()
      }),
    ),
  },
  Effect.gen(function* () {
    const shapeConfig = yield* CurrentStage.pick(shapeByKind)
    const shape = yield* shapeConfig
    const buildDatabaseOutput = yield* CurrentStage.pick(databaseOutputByKind)
    const resources = yield* Resources
    const apps = yield* appsByShape[shape](resources)

    return {
      databases: { app: buildDatabaseOutput(resources.databases.app) },
      queues: resources.queues,
      ...apps,
    }
  }),
)
