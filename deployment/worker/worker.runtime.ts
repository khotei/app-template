import * as AWS from '@alchemy.run/aws'
import { NodeHttpClient } from '@effect/platform-node'
import { Duration, Effect, flow, Layer } from 'effect'
import { FetchHttpClient } from 'effect/http'

import type { ChatAssistant } from '@app-template/application/chat'
import type { QueueName } from '@app-template/kernel/aws'
import { MinimumLogLevelFromConfig } from '@app-template/kernel/config'
import type { QueueWorker } from '@app-template/packages/aws/queue'
import { WorkerApp, WorkerAssistant, type WorkerServices } from '@app-template/worker'

import { PgClientPerInvocation } from '#deployment/postgres/pg-client.layer'
import { Queues } from '#deployment/queue/queue.resource'

/**
 * A worker Lambda's limits: an invocation is interrupted at `timeout`, and a failed reply's tail
 * runs in the margin; the queue's visibility (`resources.ts`) holds a message past both.
 */
export const workerFunctionProps = {
  functionUrl: false,
  memorySize: 256,
  timeout: Duration.minutes(14),
  timeoutMargin: Duration.seconds(10),
} as const

/**
 * The assistant's `HttpClient`: undici's in the Lambda, which waits out a long answer that Node's
 * `fetch` cuts at 300 s. The deploy runs the init on Bun, whose undici cannot close its `Agent`,
 * and asks no model, so there it is `fetch`'s.
 */
const AnswerHttpClient = Effect.sync(() =>
  globalThis.__ALCHEMY_RUNTIME__ ? NodeHttpClient.layerUndici : FetchHttpClient.layer,
).pipe(Layer.unwrap)

/** The assistant a worker Lambda asks: Anthropic's, over the client that waits out a long answer. */
export const AnthropicAssistant = WorkerAssistant.pipe(Layer.provide(AnswerHttpClient))

/** The worker's services over their leaves: a database pool per invocation, `assistant`, the log level. */
const buildWorkerLive = <E>(assistant: Layer.Layer<ChatAssistant, E>) =>
  Layer.mergeAll(
    WorkerApp.pipe(Layer.provide([PgClientPerInvocation, assistant])),
    MinimumLogLevelFromConfig,
  )

/**
 * The init of `worker`'s Lambda: it builds the worker's services over `assistant` once per
 * environment and runs the queue's handlers on each message SQS delivers, one per invocation, as
 * a timeout retries the whole batch.
 */
export const createWorkerInit = <Name extends QueueName, E>(
  worker: QueueWorker<Name, Layer.Success<typeof WorkerServices>>,
  assistant: Layer.Layer<ChatAssistant, E>,
) =>
  Effect.gen(function* () {
    // Built on the environment's scope: `Effect.provide` would close undici's client as the init
    // returns.
    const services = yield* buildWorkerLive(assistant).pipe(Layer.build)

    yield* AWS.SQS.consumeQueueMessages(
      Queues[worker.queue],
      { batchSize: 1 },
      flow(worker.consume, Effect.provideContext(services)),
    )
  }).pipe(Effect.provide(AWS.Lambda.QueueEventSource))
