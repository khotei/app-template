import { BunRuntime } from '@effect/platform-bun'
import { PgClient } from '@effect/sql-pg'
import { SQSService } from '@effect-aws/client-sqs'
import { Effect, Layer } from 'effect'
import { FetchHttpClient } from 'effect/http'

import { chatEventsQueueUrl, databaseUrl } from '@app-template/kernel/config'
import { QueueReceiver } from '@app-template/packages/aws/queue'
import { chatEventConsumer, WorkerApp } from '@app-template/worker'

/**
 * The worker over one pool for the process's life on `DATABASE_URL`, its assistant over `fetch`,
 * and the SQS client its receive loop reads with. The pool connects over TLS, the certificate
 * verified against floci's CA in `NODE_EXTRA_CA_CERTS`; the SQS client reads floci's address and
 * region from the environment itself.
 */
const WorkerDev = Layer.mergeAll(
  WorkerApp.pipe(
    Layer.provide([PgClient.layerConfig({ url: databaseUrl }), FetchHttpClient.layer]),
  ),
  // floci's queue URLs are https, its endpoint http: the SDK would warn on each call and send to
  // the URL's host, as it does unless the endpoint is given.
  SQSService.layer({ useQueueUrlAsEndpoint: false }),
)

/** The worker's handlers on each batch of the chat's events' queue at `CHAT_EVENTS_QUEUE_URL`. */
Effect.gen(function* () {
  const queueUrl = yield* chatEventsQueueUrl
  return yield* QueueReceiver.poll(queueUrl, (event) => chatEventConsumer.consume(event))
}).pipe(Effect.provide(WorkerDev), BunRuntime.runMain)
