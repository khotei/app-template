import type * as AWS from '@alchemy.run/aws'
import { ConfigProvider, Effect, Record } from 'effect'

import type { QueueName } from '@app-template/kernel/aws'

import { ApiFunction } from '#deployment/api/main'
import { Database } from '#deployment/postgres/postgres.resource'
import { Queues } from '#deployment/queue/queue.resource'
import { Attachments } from '#deployment/s3/s3.resource'
import { WebFunction } from '#deployment/web/main'

/**
 * The apps' settings, which an init binds to its Lambda. They win over the CLI's own environment,
 * where Alchemy sets `NODE_ENV=production` on itself.
 */
export const AppConfig = ConfigProvider.layerAdd(
  ConfigProvider.fromUnknown({
    NODE_ENV: 'development',
    LOG_LEVEL: 'Info',
    LLM_REPLY_MODEL: 'claude-sonnet-5-5',
    LLM_TITLE_MODEL: 'claude-haiku-5-5',
    LLM_CHAT_CONTEXT_TOKENS_LIMIT: 1_000_000,
  }),
  { asPrimary: true },
)

/** Each queue's worker Lambda, by the queue's name: a queue with none fails typecheck. */
export type WorkerFunctions = Record<
  QueueName,
  Effect.Effect<AWS.Lambda.Function, never, AWS.Providers>
>

/**
 * The app's resources, its api and its web, with `workers` running each queue's handlers; its
 * outputs are where each is reached. A stack provides `AppConfig` to it.
 */
export const createAppStack = (workers: WorkerFunctions) =>
  Effect.gen(function* () {
    const queues = yield* Effect.all(Queues)
    const workerFunctions = yield* Effect.all(workers)
    const attachments = yield* Attachments
    const database = yield* Database
    const api = yield* ApiFunction
    const web = yield* WebFunction

    return {
      webUrl: web.url,
      apiUrl: api.url,
      queueUrls: Record.map(queues, (queue) => queue.queueUrl),
      workerFunctions: Record.map(workerFunctions, (worker) => worker.functionName),
      bucketName: attachments.bucketName,
      databaseEndpoint: database.endpointAddress,
    }
  })
