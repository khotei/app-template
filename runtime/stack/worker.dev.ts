import { BunRuntime } from '@effect/platform-bun'
import { PgClient } from '@effect/sql-pg'
import { SQSService } from '@effect-aws/client-sqs'
import { Config, Effect, Layer, References } from 'effect'
import { FetchHttpClient } from 'effect/http'

import { anthropicApiKey, databaseConfig, logLevel } from '@app-template/kernel/config'
import { QueueReceiver } from '@app-template/packages/aws/queue'
import { chatEventWorker, layerWorkerAssistant, WorkerApp } from '@app-template/worker'

/**
 * The worker's handlers on each batch of the chat's events' queue, over the database, the
 * assistant's key and the log level its environment names, read once here. The pool connects over
 * TLS, the certificate verified against floci's CA in `NODE_EXTRA_CA_CERTS`; the SQS client reads
 * floci's address and region from the environment itself.
 */
Effect.gen(function* () {
  const env = yield* Config.all({
    database: databaseConfig,
    queueUrl: Config.String('CHAT_EVENTS_QUEUE_URL'),
    anthropicApiKey,
    logLevel,
  })
  const assistant = layerWorkerAssistant(env.anthropicApiKey).pipe(
    Layer.provide(FetchHttpClient.layer),
  )
  const host = Layer.mergeAll(
    WorkerApp.pipe(Layer.provide([PgClient.layer({ ...env.database, ssl: true }), assistant])),
    // floci's queue URLs are https, its endpoint http: the SDK would warn on each call and send
    // to the URL's host, as it does unless the endpoint is given.
    SQSService.layer({ useQueueUrlAsEndpoint: false }),
    Layer.succeed(References.MinimumLogLevel, env.logLevel),
  )

  return yield* QueueReceiver.poll(env.queueUrl, (event) => chatEventWorker.consume(event)).pipe(
    Effect.provide(host),
  )
}).pipe(BunRuntime.runMain)
