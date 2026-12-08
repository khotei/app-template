import { resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

import * as AWS from '@alchemy.run/aws'
import * as Alchemy from 'alchemy'
import { dotAlchemyDirectory } from 'alchemy/AlchemyContext'
import * as Command from 'alchemy/Command'
import { Stage } from 'alchemy/Stage'
import { Config, Effect, Layer } from 'effect'

import { ResourceName } from '@app-template/kernel/aws'
import {
  AlchemyStage,
  type AppMode,
  appEnvFileName,
  appMode,
  portBase,
  type StageKind,
} from '@app-template/kernel/config'

import { EnvFile } from '#runtime/resources/env-file'
import { buildAppEnv, buildAppPorts } from '#runtime/stack/app-env'
import { Attachments } from '#runtime/stack/attachments.bucket'
import { ChatQueue } from '#runtime/stack/chat.queue'
import { Database } from '#runtime/stack/database'
import { WebSite } from '#runtime/stack/web-site'

/** Where a stage's state lives, by its kind: AWS's store, or this tree's `.alchemy/`. */
const stateByKind = {
  deploy: () => AWS.state(),
  dev: () => Alchemy.localState(),
} as const satisfies Record<StageKind, () => Layer.Any>

/**
 * The stage's state store, by its kind, not by dev mode: the CLI's `destroy` and `drift` run a
 * floci stage in live mode.
 */
const StateByStage = Layer.unwrap(
  Effect.gen(function* () {
    const stage = yield* Stage
    return stateByKind[AlchemyStage.buildKind(stage)]()
  }),
)

/** How the stack runs the apps: a tree's stage by its `APP_MODE`, a deploy's as a deploy. */
type AppShape = AppMode | 'deploy'

/**
 * The shape by the stage's kind, not by dev mode: `drift`, which the scripts run before `dev`,
 * plans a floci stage outside it, and must plan the shape `dev` runs.
 */
const shapeByKind = {
  deploy: Config.succeed('deploy' as const),
  dev: appMode,
} as const satisfies Record<StageKind, Config.Config<AppShape>>

/** A file of the repository by its path from `runtime/`. */
const buildPath = (fromRuntime: string) => fileURLToPath(new URL(fromRuntime, import.meta.url))

/** The resources every shape declares, and what their consumers read of them. */
const Resources = Effect.gen(function* () {
  const attachments = yield* Attachments
  const database = yield* Database
  const chatQueue = yield* ChatQueue

  return {
    database,
    chatQueue,
    outputs: {
      queueUrl: chatQueue.queueUrl,
      bucketName: attachments.bucketName,
      databaseEndpoint: database.cluster.endpoint,
    },
  }
})

type Resources = Effect.Success<typeof Resources>

/**
 * The record of settings, written to `.alchemy/app.env` in the tree's `.alchemy/`, for a process a
 * developer starts by hand or a script that reaches the stage.
 */
const ProcessEnv = Effect.fn('ProcessEnv')(function* ({ database, chatQueue }: Resources) {
  const stage = yield* Stage
  const base = yield* portBase
  const dotAlchemy = yield* dotAlchemyDirectory
  const env = buildAppEnv({ databaseUrl: database.url, queueUrl: chatQueue.queueUrl, base })
  const path = resolve(dotAlchemy, appEnvFileName)

  yield* EnvFile('app-env', { path, stage, env })
  return { env, base, path }
})

/**
 * `dev`: the api and the worker as processes, each a `Command.Dev` of its entry under
 * `bun --watch`, over the root's `.env` (the worker's Anthropic key), which Bun reads only when
 * named (`bunfig.toml`'s `env = false`), and the record of settings `.alchemy/app.env` holds
 * too; the web's Vite proxies `/api` to the api's process.
 * The entries are named from their app's folder, never imported: `alchemy dev` plans again on a
 * save of a file the stack loaded, and in this shape it loads no app; Alchemy splits a command
 * on whitespace, so no absolute path, which a tree's folder may make one with a space, goes in it.
 */
const AppsDev = Effect.fn('AppsDev')(function* (resources: Resources) {
  const { env, base, path } = yield* ProcessEnv(resources)
  const bun = 'bun --env-file=../../.env --watch'
  const apiUrl = `http://localhost:${buildAppPorts(base).api}`

  yield* Command.Dev('api-dev', {
    command: `${bun} api.main.ts`,
    cwd: buildPath('../apps/api'),
    port: buildAppPorts(base).api,
    env,
  })
  yield* Command.Dev('worker-dev', {
    command: `${bun} worker.main.ts`,
    cwd: buildPath('../apps/worker'),
    env,
  })
  const site = yield* WebSite({ apiUrl })

  return { webUrl: site.url, apiUrl, appEnv: path }
})

/**
 * `local`: the resources and the record of settings in `.alchemy/app.env` alone; the developer
 * starts the api, the worker and the web by hand (`make api-dev`, `make worker-dev`,
 * `make web-dev`), each under a debugger or not, on the addresses this returns.
 */
const AppsLocal = Effect.fn('AppsLocal')(function* (resources: Resources) {
  const { base, path } = yield* ProcessEnv(resources)
  const ports = buildAppPorts(base)

  return {
    webUrl: `http://localhost:${ports.web}/`,
    apiUrl: `http://localhost:${ports.api}`,
    appEnv: path,
  }
})

/**
 * `stack` and a deploy: the worker and the api as Lambdas, each binding the resources it reads in
 * its own init, and the web's site, which serves the web and the api on one origin. Their classes
 * are imported here alone, so only this shape loads the apps' code, and a save of it plans again.
 */
const AppsLambda = Effect.fn('AppsLambda')(function* (_: Resources) {
  const { default: WorkerFunction } = yield* Effect.promise(() => import('#runtime/stack/worker'))
  const { default: ApiFunction } = yield* Effect.promise(() => import('#runtime/stack/api'))
  const worker = yield* WorkerFunction
  const api = yield* ApiFunction
  // Set: the api's props ask for a Function URL.
  const apiUrl = api.functionUrl.as<string>()
  const site = yield* WebSite({ apiUrl })

  return { webUrl: site.url, apiUrl, worker: worker.functionName }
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
  ResourceName.project,
  { providers: AWS.providers(), state: StateByStage },
  Effect.gen(function* () {
    const stage = yield* Stage
    const shape = yield* shapeByKind[AlchemyStage.buildKind(stage)]
    const resources = yield* Resources
    const apps = yield* appsByShape[shape](resources)

    return { ...resources.outputs, ...apps }
  }),
)
