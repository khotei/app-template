import * as AWS from '@alchemy.run/aws'
import { NodeHttpClient } from '@effect/platform-node'
import { Duration, Effect, Layer } from 'effect'
import { FetchHttpClient } from 'effect/http'

import { chatEventWorker, WorkerApp, WorkerAssistant } from '@app-template/worker'

import { ChatQueue } from '#runtime/stack/chat.queue'
import { Database } from '#runtime/stack/database'

/**
 * The worker Lambda's limits: an invocation is interrupted at `timeout`, a minute below its queue's
 * visibility, and a failed reply's tail runs in the margin, inside that minute, so the queue
 * delivers no message again while its handling runs.
 */
const workerFunctionProps = {
  functionUrl: false,
  memorySize: 256,
  timeout: Duration.subtract(ChatQueue.delivery.visibilityTimeout, Duration.minutes(1)),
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

/**
 * The worker's services over their leaves: a database pool per invocation and the assistant. The
 * assistant reads Anthropic's key as it is built, which the init does at the deploy too: Alchemy's
 * config hook records the deployer's `ANTHROPIC_API_KEY` there as the Lambda's environment,
 * `Redacted`, which Alchemy keeps in an SSM `SecureString` and loads before the Lambda's code runs,
 * and a deployer without it fails the deploy
 * (`repos/alchemy/packages/aws/src/Lambda/SecretEnv.ts:1-9`).
 */
const WorkerLive = WorkerApp.pipe(
  Layer.provide([Database.layerPgClient, WorkerAssistant.pipe(Layer.provide(AnswerHttpClient))]),
)

/**
 * The init of the worker's Lambda: it builds the worker's services once per environment and runs
 * the chat's events' handlers on each message SQS delivers, one per invocation, as a timeout
 * retries the whole batch.
 */
const workerInit = Effect.gen(function* () {
  // Built on the environment's scope: `Effect.provide` would close undici's client as the init
  // returns.
  const services = yield* Layer.build(WorkerLive)

  yield* AWS.SQS.consumeQueueMessages(ChatQueue, { batchSize: 1 }, (event) =>
    chatEventWorker.consume(event).pipe(Effect.provideContext(services)),
  )
}).pipe(Effect.provide(AWS.Lambda.QueueEventSource))

/** The Lambda that runs the worker's handlers on the chat's events. */
export default class WorkerFunction extends AWS.Lambda.Function<WorkerFunction>()(
  'worker',
  { main: import.meta.url, ...workerFunctionProps },
  workerInit,
) {}

/** The worker as a stack yields it, in one place: the chat's queue it reads, then its Lambda. */
export const Worker = Effect.gen(function* () {
  const queue = yield* ChatQueue
  const lambda = yield* WorkerFunction

  return { lambda, queue }
})
