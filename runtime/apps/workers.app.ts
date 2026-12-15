import { Effect, Layer } from 'effect'

import { DatabaseClient } from '@app-template/kernel/data'
import { WorkersApp } from '@app-template/workers'
import { AppQueueHandlers } from '@app-template/workers/app-queues-handlers'

import { Database } from '#runtime/resources/database.resource'
import { LambdaWorker, workerQueueKey } from '#runtime/templates/lambda-worker.template'

/**
 * The worker on a Lambda, over `WorkersApp.layer`, never `layerProcess`, which reads the settings
 * the stack owns at the plan: its database through its binding, which declares it and grants its
 * use.
 */
const WorkersAppLambda = WorkersApp.layer.pipe(
  Layer.provideMerge(DatabaseClient.layerClientFromAurora(Database)),
)

/** What every worker Lambda takes: this file as its entry, its leaves and the database's settings. */
const workerProps = {
  main: import.meta.url,
  leaves: WorkersAppLambda,
  env: Effect.gen(function* () {
    const { lambdaEnv } = yield* Database
    return lambdaEnv
  }),
}

/** A worker Lambda per queue of `AppQueueHandlers`, each with its handler. */
export const workerFunctions = AppQueueHandlers.map((handled) => LambdaWorker(handled, workerProps))

/**
 * The entry every worker Lambda's bundle runs: Alchemy's bootstrap imports a `main`'s default
 * export alone (`repos/alchemy/packages/alchemy/src/Runtime/Bootstrap.ts:43-49`), so the Lambdas share
 * this file, each building its own for the queue its variable names.
 */
export default Effect.gen(function* () {
  const handled = yield* AppQueueHandlers.fromConfig(workerQueueKey)
  return yield* LambdaWorker(handled, workerProps)
})
