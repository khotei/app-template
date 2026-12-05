import * as AWS from '@alchemy.run/aws'
import type { Credentials } from '@distilled.cloud/aws/Credentials'
import type { Region } from '@distilled.cloud/aws/Region'
import * as Alchemy from 'alchemy'
import type { AlchemyContext } from 'alchemy/AlchemyContext'
import type * as Command from 'alchemy/Command'
import type { Provider } from 'alchemy/Provider'
import type { Stack } from 'alchemy/Stack'
import { Stage } from 'alchemy/Stage'
import type { Server } from 'alchemy/Website/Server'
import { type Config, Effect, Layer } from 'effect'
import type { HttpClient } from 'effect/http'

import { ResourceName } from '@app-template/kernel/aws'
import { AlchemyStage, type StageKind } from '@app-template/kernel/config'

import { ChatEvents } from '#runtime/cloud/chat.queue'
import { AnthropicApiKey } from '#runtime/resources/anthropic.resource'
import { bindDatabase, Database } from '#runtime/resources/database.resource'
import { HostApps } from '#runtime/resources/host.resource'
import { Attachments } from '#runtime/resources/s3.resource'
import { WebSite } from '#runtime/resources/web.resource'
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
 * What a way of running the apps requires: the AWS providers, `Command.Dev`'s, the web's build's,
 * the AWS client the database's network reads the region's zones with when the stack plans, and
 * what the web's site reads of the run (its mode, the stack and the stage).
 */
type AppsServices =
  | AWS.Providers
  | Provider<Command.Dev>
  | Provider<Command.Build>
  | Provider<Server>
  | Credentials
  | Region
  | HttpClient.HttpClient
  | AlchemyContext
  | Stack
  | Stage

/**
 * The api and the worker, each a Lambda bound to the database, and the web's site, which serves
 * the web and the api on one origin; Anthropic's key yielded before the worker's Lambda, which
 * reads it, so it never reaches its environment.
 */
const CloudApps = Effect.gen(function* () {
  // Imported when the stack runs them: imported at the top, the Lambdas' files would load the
  // apps' code under `make dev` too, where `alchemy dev` plans the stack again on a save of any
  // file it loaded.
  const [{ default: ApiFunction }, { default: WorkerFunction }] = yield* Effect.promise(() =>
    Promise.all([import('#runtime/cloud/api.function'), import('#runtime/cloud/worker.function')]),
  )

  yield* AnthropicApiKey
  const worker = yield* WorkerFunction.pipe(Effect.provide(WorkerSettings))
  const api = yield* ApiFunction.pipe(Effect.provide(ApiSettings))
  yield* Effect.forEach([api, worker], (lambda) => bindDatabase(lambda), { discard: true })
  // Set: the api's props ask for a Function URL.
  const site = yield* WebSite(api.functionUrl.as<string>())

  return {
    // The CloudFront domain over HTTPS.
    url: site.url,
    workerFunction: worker.functionName,
  }
})

/**
 * How the stack runs the apps, by the stage's kind: a tree's on this machine, `prod` and `pr-<n>`
 * in the cloud.
 */
const appsByKind = {
  dev: HostApps,
  deploy: CloudApps,
} as const satisfies Record<StageKind, Effect.Effect<unknown, Config.ConfigError, AppsServices>>

export default Alchemy.Stack(
  ResourceName.project,
  {
    providers: AWS.providers(),
    state: StateByStage,
  },
  Effect.gen(function* () {
    const stage = yield* Stage
    const chatEventQueue = yield* ChatEvents
    const attachments = yield* Attachments
    const database = yield* Database
    const apps = yield* appsByKind[AlchemyStage.buildKind(stage)]

    return {
      ...apps,
      chatEventQueueUrl: chatEventQueue.queueUrl,
      bucketName: attachments.bucketName,
      databaseEndpoint: database.cluster.endpoint,
    }
  }),
)
