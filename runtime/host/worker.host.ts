import { BunRuntime } from '@effect/platform-bun'
import { Effect, Layer, pipe, Record } from 'effect'
import { FetchHttpClient } from 'effect/http'

import { SqsServiceFromConfig, StageQueueReceiver } from '@app-template/kernel/aws'
import { MinimumLogLevelFromConfig } from '@app-template/kernel/config'
import { PgClientFromConfig } from '@app-template/kernel/postgres'
import { queueWorkers, WorkerApp, WorkerAssistant } from '@app-template/worker'

/**
 * The worker's services over the database at `DATABASE_URL` and the assistant, with the SQS client
 * and the log level, all read from the process's environment.
 */
const WorkerHost = Layer.mergeAll(
  WorkerApp.pipe(
    Layer.provide([PgClientFromConfig, WorkerAssistant.pipe(Layer.provide(FetchHttpClient.layer))]),
  ),
  SqsServiceFromConfig,
  MinimumLogLevelFromConfig,
)

pipe(
  Record.values(queueWorkers),
  Effect.forEach(StageQueueReceiver.pollUrl, { concurrency: 'unbounded', discard: true }),
  Effect.provide(WorkerHost),
  BunRuntime.runMain,
)
