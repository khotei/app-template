import { BunHttpServer, BunRuntime } from '@effect/platform-bun'
import { PgClient } from '@effect/sql-pg'
import { SQSService } from '@effect-aws/client-sqs'
import { Config, Effect, Layer, References } from 'effect'
import { HttpRouter } from 'effect/http'

import { layerApiApp } from '@app-template/api'
import { ChatEventQueue } from '@app-template/application/chat'
import { databaseConfig, logLevel } from '@app-template/kernel/config'

/**
 * The api's routes on `PORT`, its cookie not `Secure` as this machine serves it over http, over the
 * database, the chat's event queue and the log level its environment names, read once here. The
 * pool connects over TLS, the certificate verified against floci's CA in `NODE_EXTRA_CA_CERTS`;
 * the SQS client reads floci's address and region from the environment itself.
 */
const ApiHost = Effect.gen(function* () {
  const env = yield* Config.all({
    database: databaseConfig,
    queueUrl: Config.String('CHAT_EVENTS_QUEUE_URL'),
    port: Config.Port('PORT'),
    logLevel,
  })

  return layerApiApp({ secureCookie: false }).pipe(
    Layer.provide(ChatEventQueue.layer(env.queueUrl)),
    Layer.provide([
      PgClient.layer({ ...env.database, ssl: true }),
      // floci's queue URLs are https, its endpoint http: the SDK would warn on each call and send
      // to the URL's host, as it does unless the endpoint is given.
      SQSService.layer({ useQueueUrlAsEndpoint: false }),
      Layer.succeed(References.MinimumLogLevel, env.logLevel),
    ]),
    HttpRouter.serve,
    Layer.provide(BunHttpServer.layer({ port: env.port })),
  )
}).pipe(Layer.unwrap)

BunRuntime.runMain(Layer.launch(ApiHost))
