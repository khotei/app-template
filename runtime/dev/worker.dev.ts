import { BunRuntime } from '@effect/platform-bun'
import { Effect, Layer, pipe, Record } from 'effect'
import { FetchHttpClient } from 'effect/http'

import { SqsServiceFromConfig } from '@app-template/kernel/aws'
import { MinimumLogLevelFromConfig, queueUrl } from '@app-template/kernel/config'
import { PgClientFromConfig } from '@app-template/kernel/postgres'
import { QueueReceiver } from '@app-template/packages/aws/queue'
import { queueWorkers, WorkerApp, WorkerAssistant } from '@app-template/worker'

type Worker = (typeof queueWorkers)[keyof typeof queueWorkers]

/** Runs `worker` on each batch of the queue at the URL its setting names, until a receive fails. */
const receive = Effect.fnUntraced(function* (worker: Worker) {
  const url = yield* queueUrl(worker.queue)
  return yield* QueueReceiver.poll(url, worker.consume)
})

/**
 * The worker's services over the database at `DATABASE_URL` and the assistant, with the SQS client
 * and the log level, all read from the process's environment.
 */
const WorkerDev = Layer.mergeAll(
  WorkerApp.pipe(
    Layer.provide([PgClientFromConfig, WorkerAssistant.pipe(Layer.provide(FetchHttpClient.layer))]),
  ),
  SqsServiceFromConfig,
  MinimumLogLevelFromConfig,
)

pipe(
  Record.values(queueWorkers),
  Effect.forEach(receive, { concurrency: 'unbounded', discard: true }),
  Effect.provide(WorkerDev),
  BunRuntime.runMain,
)
