import * as Lambda from '@alchemy.run/aws/Lambda'
import * as SQS from '@alchemy.run/aws/SQS'
import { Duration, Effect, Layer } from 'effect'

import { QueueConsumer } from '@app-template/packages/aws/queue'
import { AssistantHttpClientNode, chatEventConsumer, WorkerApp } from '@app-template/worker'

import { ChatQueue } from '#runtime/stack/chat.queue'
import { Database } from '#runtime/stack/database'

/**
 * The worker with its database through its binding, which declares it and grants its use, and
 * its assistant's client for Lambda's Node runtime.
 */
const WorkerBound = WorkerApp.pipe(
  Layer.provide([Database.layerDatabaseClient, AssistantHttpClientNode]),
)

/**
 * The Lambda that runs the worker's handlers on the chat's events, one message per invocation, as
 * a timeout retries the whole batch, over `WorkerBound` built once per environment, on the scope
 * Alchemy pins for an init. An invocation is interrupted at `timeout`, a minute below its queue's
 * visibility, and a failed reply's tail runs in the margin, inside that minute, so the queue
 * delivers no message again while its handling runs.
 */
export default class WorkerFunction extends Lambda.Function<WorkerFunction>()(
  'worker',
  Effect.gen(function* () {
    const { lambdaEnv } = yield* Database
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
    const handler = yield* QueueConsumer.toHandler(chatEventConsumer, WorkerBound)
    yield* SQS.consumeQueueMessages(ChatQueue, { batchSize: 1 }, handler)
  }).pipe(Effect.provide(Lambda.QueueEventSource)),
) {}
