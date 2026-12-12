import { BunCrypto } from '@effect/platform-bun'
import { Effect, Layer, References } from 'effect'
import { HttpApiBuilder } from 'effect/http-api'

import { Api } from '@app-template/application/http-api'
import { AppQueues } from '@app-template/application/queues/messages'
import { AppEnv, logLevel } from '@app-template/kernel/config'
import {
  ChatRepository,
  DatabaseClient,
  MessageRepository,
  RunRepository,
  UserRepository,
} from '@app-template/kernel/data'
import { MessageQueue } from '@app-template/packages/aws/queue'
import { Transaction } from '@app-template/packages/db'

import { ChatHandler } from '#api/chat/chat.handler'
import { HealthHandler } from '#api/health/health.handler'
import { IdentityHandler, SecureCookie } from '#api/identity/identity.handler'
import { IdentityMiddlewareLayer } from '#api/identity/identity.layer'
import { SchemaErrorsLayer } from '#api/shared/request.layer'

/**
 * The api's routes, each handler group over the services it reads, leaving open the leaves those
 * services reach outside through.
 */
export const ApiRoutesLayer = HttpApiBuilder.layer(Api).pipe(
  Layer.provide([HealthHandler, IdentityHandler, ChatHandler]),
  Layer.provide([IdentityMiddlewareLayer, SchemaErrorsLayer]),
)

/**
 * The leaves the api's services reach outside through: Postgres's repositories and the
 * transaction and Bun's crypto, leaving open the database's client and the queues' sends, which
 * differ by host.
 */
export const ApiLeavesLayer = Layer.mergeAll(
  ChatRepository.layer,
  MessageRepository.layer,
  RunRepository.layer,
  UserRepository.layer,
  Transaction.layer,
  BunCrypto.layer,
).pipe(Layer.provide(DatabaseClient.layer))

/** The api's layers: the one every host builds on, and the process's. A Lambda's is its entry's. */
export class ApiApp {
  /**
   * The api's routes over their leaves and the log level `LOG_LEVEL` names, read as it is
   * built. It leaves open the leaves that differ by host: the queues' sends, the
   * database's client, the HTTP platform, and `SecureCookie` where the page is served
   * over http.
   */
  static readonly layer = ApiRoutesLayer.pipe(
    Layer.provide(ApiLeavesLayer),
    Layer.provide(Layer.effect(References.MinimumLogLevel, logLevel)),
  )

  /**
   * `layer` in a process, over the settings the stack writes (`AppEnv`): each queue's send at its
   * URL, one
   * pool for the process's life, the cookie not `Secure`, as the page is served over http. The SQS
   * client reads floci's address, region and credentials from the environment itself. It leaves
   * open the HTTP server, which the process's entry gives: here it would join every Lambda's
   * bundle, which imports this file.
   */
  static readonly layerProcess = ApiApp.layer.pipe(
    Layer.provide([
      Layer.unwrap(
        Effect.gen(function* () {
          const urls = yield* AppEnv.QUEUE_URLS
          return MessageQueue.layerSendFromUrls(AppQueues, urls)
        }),
      ),
      DatabaseClient.layerClientFromUrl(AppEnv.DATABASE_URL),
      Layer.succeed(SecureCookie, false),
    ]),
    Layer.provide(MessageQueue.layerClient),
  )
}

export { SecureCookie }
