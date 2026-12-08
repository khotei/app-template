import { BunFileSystem, BunRuntime } from '@effect/platform-bun'
import { SQSService } from '@effect-aws/client-sqs'
import { Effect, Layer } from 'effect'
import { FetchHttpClient } from 'effect/http'

import { chatEventsQueueUrl, PgClientFromConfig } from '@app-template/kernel/config'
import { QueueConsumer, QueueReceiver } from '@app-template/packages/aws/queue'

import { chatEventConsumer, WorkerApp } from '#worker/worker.layer'

/**
 * The worker over one pool for the process's life, on the settings the stack writes, its
 * assistant over Bun's `fetch`.
 */
const WorkerProcess = WorkerApp.pipe(
  Layer.provide([PgClientFromConfig, FetchHttpClient.layer]),
  Layer.provide(BunFileSystem.layer),
)

/**
 * The worker as a process: its handlers on each batch of the chat's events' queue at
 * `CHAT_EVENTS_QUEUE_URL`, received by long polls, as an event source hands a Lambda its batch.
 * The SQS client reads floci's address, region and credentials from the environment itself, and
 * sends to its endpoint, as floci's queue URLs are https and its endpoint http. `make app-start`
 * runs it as a `Command.Dev`, `bun run dev` by hand: one file, no branch.
 */
Effect.gen(function* () {
  const queueUrl = yield* chatEventsQueueUrl
  const handler = yield* QueueConsumer.toHandler(chatEventConsumer, WorkerProcess)
  return yield* QueueReceiver.poll(queueUrl, handler)
}).pipe(
  Effect.provide(SQSService.layer({ useQueueUrlAsEndpoint: false })),
  Effect.scoped,
  BunRuntime.runMain,
)
