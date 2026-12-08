import { BunRuntime } from '@effect/platform-bun'
import { SQSService } from '@effect-aws/client-sqs'
import { Effect, Layer } from 'effect'

import { AppEnv } from '@app-template/kernel/config'
import { Database } from '@app-template/kernel/data'
import { QueueConsumer, QueueReceiver } from '@app-template/packages/aws/queue'

import { chatEventConsumer, WorkerApp } from '#worker/worker.layer'

/** The worker over one pool for the process's life, on the settings the stack writes. */
const WorkerProcess = WorkerApp.pipe(
  Layer.provide(Database.layerClientFromUrl(AppEnv.DATABASE_URL.config)),
)

/**
 * The worker as a process: its handlers on each batch of the chat's events' queue at
 * `CHAT_EVENTS_QUEUE_URL`, received by long polls, as an event source hands a Lambda its batch.
 * The SQS client reads floci's address, region and credentials from the environment itself.
 * `make app-start` runs it as a `Command.Dev`, `bun run dev` by hand: one file, no branch.
 */
Effect.gen(function* () {
  const queueUrl = yield* AppEnv.CHAT_EVENTS_QUEUE_URL.config
  const handler = yield* QueueConsumer.toHandler(chatEventConsumer, WorkerProcess)
  return yield* QueueReceiver.poll(queueUrl, handler)
}).pipe(
  // WORKAROUND(no issue): floci's queue URLs are https and its endpoint http, so the client sends
  // to the endpoint, not the URL's host; it goes when floci's URLs name its endpoint.
  Effect.provide(SQSService.layer({ useQueueUrlAsEndpoint: false })),
  Effect.scoped,
  BunRuntime.runMain,
)
