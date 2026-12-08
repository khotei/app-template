import * as Lambda from '@alchemy.run/aws/Lambda'
import { Duration, Effect, Layer } from 'effect'

import { Database } from '@app-template/kernel/data'
import { QueueConsumer, QueueReceiver } from '@app-template/packages/aws/queue'
import { chatEventConsumer, WorkerApp } from '@app-template/worker'

import { ChatQueue } from '#runtime/resources/chat-queue.resource'
import { DatabaseAurora } from '#runtime/resources/database-aurora.resource'

/**
 * The worker on a Lambda, over `WorkerApp.layer`, never `layerProcess`, which reads the settings
 * the stack owns at the plan: its database through its binding, which declares it and grants its
 * use.
 */
const WorkerAppLambda = WorkerApp.layer.pipe(
  Layer.provide(
    Database.layerClientFromAurora(DatabaseAurora, {
      databaseName: DatabaseAurora.databaseName,
      ssl: DatabaseAurora.ssl,
    }),
  ),
)

/**
 * The Lambda that runs the worker's handlers on the chat's events, one message per invocation, as
 * a timeout retries the whole batch, over `WorkerAppLambda` built once per environment, on the scope
 * Alchemy pins for an init. An invocation is interrupted at `timeout`, a minute below its queue's
 * visibility, and a failed reply's tail runs in the margin, inside that minute, so the queue
 * delivers no message again while its handling runs.
 */
export default class WorkerFunction extends Lambda.Function<WorkerFunction>()(
  'worker',
  Effect.gen(function* () {
    const { lambdaEnv } = yield* DatabaseAurora
    return {
      main: import.meta.url,
      functionUrl: false,
      memorySize: 256,
      timeout: Duration.subtract(ChatQueue.delivery.visibilityTimeout, Duration.minutes(1)),
      timeoutMargin: Duration.seconds(10),
      env: lambdaEnv,
    }
  }),
  Effect.gen(function* () {
    const handler = yield* QueueConsumer.toHandler(chatEventConsumer, WorkerAppLambda)
    yield* QueueReceiver.subscribe(ChatQueue, handler, { batchSize: 1 })
  }).pipe(Effect.provide(Lambda.QueueEventSource)),
) {}
