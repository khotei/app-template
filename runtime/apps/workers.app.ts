import { Effect, Layer } from 'effect'

import { DatabaseClient } from '@app-template/core/data'
import { AppQueues } from '@app-template/core/queues'
import { WorkersApp } from '@app-template/workers'

import { Database } from '#runtime/resources/database.resource'
import { LambdaWorker, workerQueueKey } from '#runtime/templates/lambda-worker.template'

/**
 * The workers on a Lambda, over `WorkersApp.layer`, never `layerProcess`, which reads the settings
 * the stack owns at the plan: its database through its binding, which declares it and grants its
 * use.
 */
const WorkersAppLambda = WorkersApp.layer.pipe(
  Layer.provideMerge(DatabaseClient.layerClientFromAurora(Database)),
)

/** What every worker Lambda takes: this file as its entry, its leaves and the database's settings. */
const workerProps = {
  env: Effect.gen(function* () {
    const { lambdaEnv } = yield* Database
    return lambdaEnv
  }),
  leaves: WorkersAppLambda,
  main: import.meta.url,
}

/** A worker Lambda per queue of `AppQueues`, each with its handler. */
export const workerFunctions = AppQueues.map((handled) => LambdaWorker(handled, workerProps))

/**
 * The entry every worker Lambda's bundle runs: Alchemy's bootstrap imports a `main`'s default
 * export alone (`repos/alchemy/packages/alchemy/src/Runtime/Bootstrap.ts:43-49`), so the Lambdas share
 * this file, each building its own for the queue its variable names.
 */
export default Effect.gen(function* () {
  const handled = yield* AppQueues.fromConfig(workerQueueKey)
  return yield* LambdaWorker(handled, workerProps)
})
