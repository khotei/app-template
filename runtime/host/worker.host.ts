import { BunRuntime } from '@effect/platform-bun'
import { Effect, Layer } from 'effect'
import { FetchHttpClient } from 'effect/http'

import { MinimumLogLevelFromConfig } from '@app-template/kernel/config'
import { QueueReceiver } from '@app-template/packages/aws/queue'
import { chatEventWorker, WorkerApp, WorkerAssistant } from '@app-template/worker'

import { PgClientFromConfig } from '#runtime/clients/database.client'
import { SqsServiceFromConfig } from '#runtime/clients/sqs.client'

/**
 * The worker's services over the database its `DATABASE_*` settings name and the assistant, with
 * the SQS client and the log level, all read from the process's environment.
 */
const WorkerHost = Layer.mergeAll(
  WorkerApp.pipe(
    Layer.provide([PgClientFromConfig, WorkerAssistant.pipe(Layer.provide(FetchHttpClient.layer))]),
  ),
  SqsServiceFromConfig,
  MinimumLogLevelFromConfig,
)

QueueReceiver.pollQueueOf(chatEventWorker).pipe(
  Effect.flatten,
  Effect.provide(WorkerHost),
  BunRuntime.runMain,
)
