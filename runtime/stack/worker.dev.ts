import { BunRuntime } from '@effect/platform-bun'
import { Config, Effect, Layer } from 'effect'
import { FetchHttpClient } from 'effect/http'

import { MinimumLogLevelFromConfig } from '@app-template/kernel/config'
import { QueueReceiver } from '@app-template/packages/aws/queue'
import { chatEventWorker, WorkerApp, WorkerAssistant } from '@app-template/worker'

import { PgClientFromConfig } from '#runtime/stack/database.client'
import { SqsServiceFromConfig } from '#runtime/stack/sqs.client'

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

Effect.gen(function* () {
  const queueUrl = yield* Config.String('CHAT_EVENTS_QUEUE_URL')

  return yield* QueueReceiver.poll(queueUrl, (event) => chatEventWorker.consume(event))
}).pipe(Effect.provide(WorkerHost), BunRuntime.runMain)
