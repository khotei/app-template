import * as AWS from '@alchemy.run/aws'
import * as SQL from '@alchemy.run/sql/Postgres'
import { NodeHttpClient } from '@effect/platform-node'
import { Duration, Effect, Layer } from 'effect'

import { databaseUrl } from '@app-template/kernel/config'
import { chatEventConsumer, WorkerApp } from '@app-template/worker'

import { runtimeOnly } from '#runtime/resources/runtime-only'
import { ChatQueue } from '#runtime/stack/chat.queue'

/**
 * The init of the worker's Lambda: it runs the chat's events' handlers on each message SQS
 * delivers, one per invocation, as a timeout retries the whole batch, over `WorkerApp` built once
 * per environment where the Lambda runs: a pool per invocation on `DATABASE_URL`, which a
 * connection waits up to 45 s on for a database that wakes, and the assistant over undici, which
 * waits out a long answer that Node's `fetch` cuts at 300 s. At the plan the services are not built,
 * as the stack binds their environment (`app.prod.stack.ts`), while the consumer still registers the
 * queue's event source.
 */
const WorkerProd = Effect.gen(function* () {
  // Built on the environment's scope: `Effect.provide` would close undici's client as the init
  // returns.
  const services = yield* WorkerApp.pipe(
    Layer.provide([
      SQL.PostgresLayer({
        url: databaseUrl,
        connectTimeout: Duration.seconds(45),
      }),
      NodeHttpClient.layerUndici,
    ]),
    Layer.build,
    runtimeOnly,
  )

  yield* AWS.SQS.consumeQueueMessages(ChatQueue, { batchSize: 1 }, (event) =>
    Effect.fromOption(services).pipe(
      // Never none where a message is delivered: the services are built wherever the Lambda runs.
      Effect.orDie,
      Effect.flatMap((context) =>
        chatEventConsumer.consume(event).pipe(Effect.provideContext(context)),
      ),
    ),
  )
}).pipe(Effect.provide(AWS.Lambda.QueueEventSource))

/**
 * The Lambda that runs the worker's handlers on the chat's events. An invocation is interrupted at
 * `timeout`, a minute below its queue's visibility, and a failed reply's tail runs in the margin,
 * inside that minute, so the queue delivers no message again while its handling runs.
 */
export default class WorkerFunction extends AWS.Lambda.Function<WorkerFunction>()(
  'worker',
  {
    main: import.meta.url,
    functionUrl: false,
    memorySize: 256,
    timeout: Duration.subtract(ChatQueue.delivery.visibilityTimeout, Duration.minutes(1)),
    timeoutMargin: Duration.seconds(10),
  },
  WorkerProd,
) {}
