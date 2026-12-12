import * as Lambda from '@alchemy.run/aws/Lambda'
import { Array as Arr, Duration, Effect, Layer } from 'effect'

import { type AppQueue, AppQueues } from '@app-template/application/queues'
import { DatabaseClient } from '@app-template/kernel/data'
import { MessageQueue } from '@app-template/packages/aws/queue'
import { WorkerApp } from '@app-template/worker'

import { Database } from '#runtime/resources/database.resource'

/**
 * The worker on a Lambda, over `WorkerApp.layer`, never `layerProcess`, which reads the settings
 * the stack owns at the plan: its database through its binding, which declares it and grants its
 * use.
 */
const WorkerAppLambda = WorkerApp.layer.pipe(
  Layer.provide(DatabaseClient.layerClientFromAurora(Database)),
)

/** The variable that names a worker Lambda's queue, which the entry below picks its Lambda by. */
const workerQueueKey = 'WORKER_QUEUE'

/**
 * The Lambda that runs `queue`'s listener on its event source, one message per invocation, over
 * `WorkerAppLambda` built once per environment (`WorkerApp.subscribe`). An invocation is
 * interrupted at `timeout`, a minute below its queue's visibility, and a failed reply's tail runs
 * in the margin, inside that minute, so the queue delivers no message again while its handling
 * runs.
 */
const buildWorkerFunction = (queue: AppQueue) =>
  Lambda.Function(
    `worker-${queue.queueName}`,
    Effect.gen(function* () {
      const { lambdaEnv } = yield* Database
      return {
        main: import.meta.url,
        functionUrl: false,
        memorySize: 256,
        timeout: Duration.subtract(queue.visibilityTimeout, Duration.minutes(1)),
        timeoutMargin: Duration.seconds(10),
        env: { ...lambdaEnv, [workerQueueKey]: queue.queueName },
      }
    }),
    WorkerApp.subscribe(queue, WorkerAppLambda).pipe(Effect.provide(Lambda.QueueEventSource)),
  )

/** A worker Lambda per queue of `AppQueues`. */
export const QueueWorkerFunctions = Arr.map(AppQueues.queues, buildWorkerFunction)

/**
 * The entry every worker Lambda's bundle runs: Alchemy's bootstrap imports a `main`'s default
 * export alone, so the Lambdas share this file, each building its own for the queue its variable
 * names.
 */
export default Effect.gen(function* () {
  const queue = yield* MessageQueue.fromConfig(AppQueues.queues, workerQueueKey)
  return yield* buildWorkerFunction(queue)
})
