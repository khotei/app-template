import { BunRuntime } from '@effect/platform-bun'
import { Effect, Layer, pipe, Record } from 'effect'
import { FetchHttpClient } from 'effect/http'

import { StageQueueReceiver } from '@app-template/kernel/aws'
import { MinimumLogLevelFromConfig } from '@app-template/kernel/config'
import { queueWorkers, WorkerApp, WorkerAssistant } from '@app-template/worker'

import { layerPgClientFromConfig } from '#runtime/clients/database.client'
import { SqsServiceFromConfig } from '#runtime/clients/sqs.client'

/**
 * The worker's services over the database its `DATABASE_*` settings name and the assistant, with
 * the SQS client and the log level, all read from the process's environment.
 */
const WorkerHost = Layer.mergeAll(
  WorkerApp.pipe(
    Layer.provide([
      layerPgClientFromConfig({}),
      WorkerAssistant.pipe(Layer.provide(FetchHttpClient.layer)),
    ]),
  ),
  SqsServiceFromConfig,
  MinimumLogLevelFromConfig,
)

pipe(
  Record.values(queueWorkers),
  Effect.forEach((worker) => StageQueueReceiver.pollUrl(worker), {
    concurrency: 'unbounded',
    discard: true,
  }),
  Effect.provide(WorkerHost),
  BunRuntime.runMain,
)
