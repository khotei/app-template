import * as AWS from '@alchemy.run/aws'
import * as Alchemy from 'alchemy'
import { Stage } from 'alchemy/Stage'
import { Effect, Layer, Record } from 'effect'

import { ResourceName } from '@app-template/kernel/aws'
import { AlchemyStage, appCompute, type StageKind } from '@app-template/kernel/config'

import ApiFunction, { ApiSettings } from '#runtime/functions/api.function'
import WebFunction from '#runtime/functions/web.function'
import { WorkerFunctions } from '#runtime/functions/worker/worker.function'
import { WorkerSettings } from '#runtime/functions/worker/worker.init'
import { Database } from '#runtime/resources/database.resource'
import { AppProcesses } from '#runtime/resources/process.resource'
import { Queues } from '#runtime/resources/queue.resource'
import { Attachments } from '#runtime/resources/s3.resource'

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

/** The api, the web and the worker, each a Lambda, the web naming the api's URL. */
const AppFunctions = Effect.gen(function* () {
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
 * How the stack runs the apps, by the compute `make` asks for; a compute without a row fails
 * typecheck where the stack indexes the table.
 */
const appsByCompute = {
  lambdas: AppFunctions,
  processes: AppProcesses,
} as const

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
