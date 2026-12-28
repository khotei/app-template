import { BunCrypto } from '@effect/platform-bun'
import { Effect, Layer } from 'effect'
import { HttpRouter } from 'effect/http'
import { HttpApiBuilder } from 'effect/http-api'

import { UserChatController, UserRunLimit } from '@app-template/application/chat'
import { IdentityAuthenticator } from '@app-template/application/identity'
import { Api } from '@app-template/application/public/rest-api'
import {
  LlmUsageGlobalBudget,
  UserLlmUsageCalculator,
  UserLlmUsageLimit,
} from '@app-template/application/usage'
import { AppEnv, MinimumLogLevelFromConfig } from '@app-template/kernel/config'
import { DatabaseClient } from '@app-template/kernel/data'
import { MessageQueue } from '@app-template/packages/aws/queue'
import { AppQueues, AppQueueUrls } from '@app-template/queues'

import { ChatHandler } from '#api/chat/chat.handler'
import { HealthHandler } from '#api/health/health.handler'
import { IdentityMiddlewareLayer } from '#api/identity/identity-middleware.layer'
import { IdentityHandler, SecureCookie } from '#api/identity/identity.handler'
import { SchemaErrorsLayer } from '#api/request/request-middleware.layer'
import { UsageHandler } from '#api/usage/usage.handler'

/**
 * The api's routes, each handler group and middleware over the services it reads, left open, as a
 * service's `layerNoDeps` is: a test gives them doubles.
 *
 * A page of any origin may read their answers, as the web's page is served from another origin than
 * the api. No call from there carries the identity's cookie: a browser refuses `*` to one that does.
 */
export const ApiRoutesLayer = Layer.mergeAll(HttpApiBuilder.layer(Api), HttpRouter.cors()).pipe(
  Layer.provide([HealthHandler, IdentityHandler, ChatHandler, UsageHandler]),
  Layer.provide([IdentityMiddlewareLayer, SchemaErrorsLayer]),
)

/**
 * The services the api's routes read, each by its `layer`, which closes its module's services and
 * repositories and the services of other modules it reads; a layer two of them hold builds once.
 */
export const ApiServicesLayer = Layer.mergeAll(
  UserChatController.layer,
  IdentityAuthenticator.layer,
  UserLlmUsageCalculator.layer,
)

/**
 * The platform the api's services reach outside through: the database's client over the pool and
 * Bun's crypto, leaving open the pool and the queues' sends, which differ by host.
 */
export const ApiLeavesLayer = Layer.mergeAll(DatabaseClient.layer, BunCrypto.layer)

/** The api's layers: the one every host builds on, and the process's. A Lambda's is its entry's. */
export class ApiApp {
  /**
   * The api's routes over their services, the platform, the three limits and the log level
   * `LOG_LEVEL` names, each read as it is built. It leaves open the leaves that differ by host: the
   * queues' sends, the database's client, the HTTP platform, and `SecureCookie` where the page is
   * served over http.
   */
  static readonly layer = ApiRoutesLayer.pipe(
    Layer.provide(ApiServicesLayer),
    Layer.provide(ApiLeavesLayer),
    Layer.provide([
      UserLlmUsageLimit.layerFromConfig,
      LlmUsageGlobalBudget.layerFromConfig,
      UserRunLimit.layerFromConfig,
    ]),
    Layer.provide(MinimumLogLevelFromConfig),
  )

  /**
   * `layer` in a process, over the settings the stack writes (`AppEnv`): each queue's send at its
   * URL (`AppQueueUrls`), one pool for the process's life, the cookie not `Secure`, as the page is
   * served over http. It leaves open the HTTP server, which the process's entry gives: here it
   * would join every Lambda's bundle, which imports this file.
   */
  static readonly layerProcess = ApiApp.layer.pipe(
    Layer.provide([
      Layer.unwrap(
        Effect.gen(function* () {
          const urls = yield* AppQueueUrls
          return AppQueues.queues.layerSendFromUrls(urls)
        }),
      ).pipe(Layer.provide(AppQueueUrls.layerFromConfig)),
      DatabaseClient.layerClientFromUrl(AppEnv.config.DATABASE_URL),
      Layer.succeed(SecureCookie, false),
    ]),
    Layer.provide(MessageQueue.layerClientFromConfig(AppEnv.awsClient)),
  )
}

export { SecureCookie }
