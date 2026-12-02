import * as AWS from '@alchemy.run/aws'
import { NodeHttpClient } from '@effect/platform-node'
import type { PlatformIdentity } from 'alchemy/Platform'
import { ConfigProvider, Duration, Effect, flow, Layer } from 'effect'
import { FetchHttpClient } from 'effect/http'

import type { QueueName } from '@app-template/kernel/aws'
import { MinimumLogLevelFromConfig } from '@app-template/kernel/config'
import type { QueueWorker } from '@app-template/packages/aws/queue'
import { WorkerApp, WorkerAssistant, type WorkerServices } from '@app-template/worker'

import { databaseCaEnv, PgClientPerInvocation } from '#runtime/resources/database.resource'
import { Queues } from '#runtime/resources/queue.resource'

/**
 * A worker Lambda's limits: an invocation is interrupted at `timeout`, and a failed reply's tail
 * runs in the margin; the queue's visibility (`resources.ts`) holds a message past both.
 */
const workerFunctionProps = {
  functionUrl: false,
  memorySize: 256,
  timeout: Duration.minutes(14),
  timeoutMargin: Duration.seconds(10),
  env: databaseCaEnv,
} as const

/** The settings the worker reads, by their variables' names; Anthropic's key is the deployer's. */
export const workerSettings = {
  LOG_LEVEL: 'Info',
  LLM_REPLY_MODEL: 'claude-sonnet-5-5',
  LLM_TITLE_MODEL: 'claude-haiku-5-5',
  LLM_CHAT_CONTEXT_TOKENS_LIMIT: '1000000',
} as const

/**
 * The worker's settings, which the stack provides where it yields the worker Lambdas. They win
 * over the CLI's own environment, as the api's do; Anthropic's key comes from there.
 */
export const WorkerSettings = ConfigProvider.layerAdd(ConfigProvider.fromUnknown(workerSettings), {
  asPrimary: true,
})

/**
 * The assistant's `HttpClient`: undici's in the Lambda, which waits out a long answer that Node's
 * `fetch` cuts at 300 s. The deploy runs the init on Bun, whose undici cannot close its `Agent`,
 * and asks no model, so there it is `fetch`'s.
 */
const AnswerHttpClient = Effect.sync(() =>
  globalThis.__ALCHEMY_RUNTIME__ ? NodeHttpClient.layerUndici : FetchHttpClient.layer,
).pipe(Layer.unwrap)

/** The worker's services over their leaves: a database pool per invocation, the assistant, the log level. */
const WorkerLive = Layer.mergeAll(
  WorkerApp.pipe(
    Layer.provide([PgClientPerInvocation, WorkerAssistant.pipe(Layer.provide(AnswerHttpClient))]),
  ),
  MinimumLogLevelFromConfig,
)

/**
 * The class of `worker`'s Lambda, whose file is `main`: its id, `<queue>-worker`, and its init
 * come from the one `worker`, so the id `WorkerFunction` checks names the queue the Lambda reads.
 * The init builds the worker's services once per environment and runs the queue's handlers on
 * each message SQS delivers, one per invocation, as a timeout retries the whole batch.
 */
export const createWorkerFunction =
  <Self>() =>
  <Name extends QueueName>(
    worker: QueueWorker<Name, Layer.Success<typeof WorkerServices>>,
    main: string,
  ) =>
    AWS.Lambda.Function<Self>()(
      `${worker.queue}-worker`,
      { main, ...workerFunctionProps },
      Effect.gen(function* () {
        // Built on the environment's scope: `Effect.provide` would close undici's client as the
        // init returns.
        const services = yield* Layer.build(WorkerLive)

        yield* AWS.SQS.consumeQueueMessages(
          Queues[worker.queue],
          { batchSize: 1 },
          flow(worker.consume, Effect.provideContext(services)),
        )
      }).pipe(Effect.provide(AWS.Lambda.QueueEventSource)),
    )

/** A queue's worker Lambda, as the stack yields it: its id names the queue `Name`. */
export type WorkerFunction<Name extends QueueName> = Effect.Effect<
  AWS.Lambda.Function,
  never,
  AWS.Providers
> &
  PlatformIdentity<`${Name}-worker`>
