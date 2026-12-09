import * as Lambda from '@alchemy.run/aws/Lambda'
import { Array as Arr, Config, Duration, Effect, Layer, pipe, Record } from 'effect'

import { AppQueueMessages } from '@app-template/application/queue-messages'
import { DatabaseClient } from '@app-template/kernel/data'
import type { QueueMessageClass } from '@app-template/packages/aws/queue'
import { WorkerApp } from '@app-template/worker'

import { AppMessageQueues } from '#runtime/resources/app-message-queues.resource'
import { Database } from '#runtime/resources/database.resource'

/**
 * The worker on a Lambda, over `WorkerApp.layer`, never `layerProcess`, which reads the settings
 * the stack owns at the plan: its database through its binding, which declares it and grants its
 * use.
 */
const WorkerAppLambda = WorkerApp.layer.pipe(
  Layer.provide(
    DatabaseClient.layerClientFromAurora(Database, {
      databaseName: Database.databaseName,
      ssl: Database.ssl,
    }),
  ),
)

/** The variable that names a worker Lambda's queue, which the entry below picks its Lambda by. */
const workerQueueKey = 'WORKER_QUEUE'

/**
 * The Lambda that runs the handler of `message` on its queue, one message per invocation, over
 * `WorkerAppLambda` built once per environment, on the scope Alchemy pins for an init
 * (`WorkerApp.subscribe`). An invocation is interrupted at `timeout`, a minute below its queue's
 * visibility, and a failed reply's tail runs in the margin, inside that minute, so the queue
 * delivers no message again while its handling runs.
 */
const buildWorkerFunction = (message: QueueMessageClass) =>
  Lambda.Function(
    `worker-${message.queue.name}`,
    Effect.gen(function* () {
      const { lambdaEnv } = yield* Database
      return {
        main: import.meta.url,
        functionUrl: false,
        memorySize: 256,
        timeout: Duration.subtract(message.queue.visibilityTimeout, Duration.minutes(1)),
        timeoutMargin: Duration.seconds(10),
        env: { ...lambdaEnv, [workerQueueKey]: message.queue.name },
      }
    }),
    Effect.gen(function* () {
      const queue = yield* pipe(
        AppMessageQueues[message.queue.name],
        Effect.fromNullishOr,
        Effect.orDie,
      )
      yield* WorkerApp.subscribe(message, { queue, layer: WorkerAppLambda })
    }).pipe(Effect.provide(Lambda.QueueEventSource)),
  )

/** A worker Lambda per queue message of `AppQueueMessages`, by its queue's name. */
export const QueueWorkerFunctions = Record.fromEntries(
  Arr.map(AppQueueMessages, (message) => [message.queue.name, buildWorkerFunction(message)]),
)

/**
 * The entry every worker Lambda's bundle runs: Alchemy's bootstrap imports a `main`'s default
 * export alone, so the Lambdas share this file, each picking its own by the queue its variable
 * names.
 */
export default Effect.gen(function* () {
  const name = yield* Config.String(workerQueueKey)
  const workerFunction = yield* pipe(QueueWorkerFunctions[name], Effect.fromNullishOr, Effect.orDie)
  return yield* workerFunction
})
