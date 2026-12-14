import * as Lambda from '@alchemy.run/aws/Lambda'
import { Duration, Effect, Layer } from 'effect'

import { DatabaseClient } from '@app-template/kernel/data'
import type { Handled } from '@app-template/packages/aws/queue'
import { WorkerApp } from '@app-template/worker'
import { AppQueueHandlers } from '@app-template/worker/app-queues-handlers'

import { Database } from '#runtime/resources/database.resource'
import { SQSQueue } from '#runtime/templates/sqs-queue.template'

/**
 * The worker on a Lambda, over `WorkerApp.layer`, never `layerProcess`, which reads the settings
 * the stack owns at the plan: its database through its binding, which declares it and grants its
 * use.
 */
const WorkerAppLambda = WorkerApp.layer.pipe(
  Layer.provideMerge(DatabaseClient.layerClientFromAurora(Database)),
)

/** The variable that names a worker Lambda's queue, which the entry below picks its Lambda by. */
const workerQueueKey = 'WORKER_QUEUE'

/**
 * The Lambda that runs the handler of `handled`'s queue on its event source, one message per
 * invocation, over `WorkerAppLambda`, built with the handlers' services once per environment, on
 * the scope of the Lambda's init. An invocation is interrupted at `timeout`, a minute below its
 * queue's visibility, and a failed reply's tail runs in the margin, inside that minute, so the
 * queue delivers no message again while its handling runs.
 */
const buildWorkerFunction = (handled: Handled<typeof AppQueueHandlers>) =>
  Lambda.Function(
    `worker-${handled.queue.queueName}`,
    Effect.gen(function* () {
      const { lambdaEnv } = yield* Database
      return {
        main: import.meta.url,
        functionUrl: false,
        memorySize: 256,
        timeout: Duration.subtract(handled.queue.visibilityTimeout, Duration.minutes(1)),
        timeoutMargin: Duration.seconds(10),
        env: { ...lambdaEnv, [workerQueueKey]: handled.queue.queueName },
      }
    }),
    handled
      .consume((queue) => SQSQueue(queue), WorkerAppLambda)
      .pipe(Effect.provide(Lambda.QueueEventSource)),
  )

/** A worker Lambda per queue of `AppQueueHandlers`, each with its handler. */
export const WorkerFunctions = AppQueueHandlers.map((handled) => buildWorkerFunction(handled))

/**
 * The entry every worker Lambda's bundle runs: Alchemy's bootstrap imports a `main`'s default
 * export alone (`repos/alchemy/packages/alchemy/src/Runtime/Bootstrap.ts:43-49`), so the Lambdas share
 * this file, each building its own for the queue its variable names.
 */
export default Effect.gen(function* () {
  const handled = yield* AppQueueHandlers.fromConfig(workerQueueKey)
  return yield* buildWorkerFunction(handled)
})
