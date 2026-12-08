import * as AWS from '@alchemy.run/aws'
import * as Alchemy from 'alchemy'
import { Stage } from 'alchemy/Stage'
import { Effect, Layer } from 'effect'

import { ResourceName } from '@app-template/kernel/aws'
import { AlchemyStage, type StageKind } from '@app-template/kernel/config'

import ApiFunction from '#runtime/stack/api'
import { Attachments } from '#runtime/stack/attachments.bucket'
import { ChatQueue } from '#runtime/stack/chat.queue'
import { Database } from '#runtime/stack/database'
import { WebSite } from '#runtime/stack/web-site'
import WorkerFunction from '#runtime/stack/worker'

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

/**
 * The app's one stack, which `make dev` runs on a tree's stage in floci and `make deploy` on
 * `prod` and `pr-<n>` on AWS: the worker and the api as Lambdas, each binding the resources it
 * reads in its own init, and the web's site, which serves the web and the api on one origin.
 */
export default Alchemy.Stack(
  ResourceName.project,
  { providers: AWS.providers(), state: StateByStage },
  Effect.gen(function* () {
    const attachments = yield* Attachments
    const database = yield* Database
    const chatQueue = yield* ChatQueue
    const worker = yield* WorkerFunction
    const api = yield* ApiFunction
    // Set: the api's props ask for a Function URL.
    const apiUrl = api.functionUrl.as<string>()
    const site = yield* WebSite({ apiUrl })

    return {
      webUrl: site.url,
      apiUrl,
      worker: worker.functionName,
      queueUrl: chatQueue.queueUrl,
      bucketName: attachments.bucketName,
      databaseEndpoint: database.cluster.endpoint,
    }
  }),
)
