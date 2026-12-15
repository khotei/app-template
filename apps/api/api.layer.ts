import { BunCrypto } from '@effect/platform-bun'
import { Config, Effect, Layer, Option, References } from 'effect'
import { HttpApiBuilder } from 'effect/http-api'

import { UserChatService, UserMessageService, UserRunService } from '@app-template/application/chat'
import { Api } from '@app-template/application/http-api'
import { IdentityService } from '@app-template/application/identity'
import { AppQueues } from '@app-template/application/queues'
import { LlmUsageLimitFromUsd, UserLlmUsageAllowance } from '@app-template/application/usage'
import { AppEnv, logLevel } from '@app-template/kernel/config'
import { DatabaseClient } from '@app-template/kernel/data'
import { MessageQueue } from '@app-template/packages/aws/queue'

import { ChatHandler } from '#api/chat/chat.handler'
import { HealthHandler } from '#api/health/health.handler'
import { IdentityHandler, SecureCookie } from '#api/identity/identity.handler'
import { IdentityMiddlewareLayer } from '#api/identity/identity.layer'
import { SchemaErrorsLayer } from '#api/shared/request.layer'

/**
 * The api's routes, each handler group and middleware over the services it reads, left open, as a
 * service's `layerNoDeps` is: a test gives them doubles.
 */
export const ApiRoutesLayer = HttpApiBuilder.layer(Api).pipe(
  Layer.provide([HealthHandler, IdentityHandler, ChatHandler]),
  Layer.provide([IdentityMiddlewareLayer, SchemaErrorsLayer]),
)

/**
 * The services the api's routes read, each by its `layer`, which closes its module's services and
 * repositories and the services of other modules it reads; a layer two of them hold builds once.
 */
export const ApiServicesLayer = Layer.mergeAll(
  UserChatService.layer,
  UserMessageService.layer,
  UserRunService.layer,
  IdentityService.layer,
)

/**
 * The platform the api's services reach outside through: the database's client over the pool and
 * Bun's crypto, leaving open the pool and the queues' sends, which differ by host.
 */
export const ApiLeavesLayer = Layer.mergeAll(DatabaseClient.layer, BunCrypto.layer)

/** The api's layers: the one every host builds on, and the process's. A Lambda's is its entry's. */
export class ApiApp {
  /**
   * The api's routes over their services, the platform, the user's allowance and the log level
   * `LOG_LEVEL` names, each read as it is built. It leaves open the leaves that differ by host: the queues' sends, the
   * database's client, the HTTP platform, and `SecureCookie` where the page is served
   * over http.
   */
  static readonly layer = ApiRoutesLayer.pipe(
    Layer.provide(ApiServicesLayer),
    Layer.provide(ApiLeavesLayer),
    // The user's allowance the owner sets: none unless `USER_ALLOWANCE_ENABLED`, then
    // `USER_ALLOWANCE_USD` in dollars, both read as it is built, so a Lambda's init reads them at
    // the plan and Alchemy's config hook binds the deployer's into it.
    Layer.provide(
      Layer.effect(
        UserLlmUsageAllowance,
        Effect.gen(function* () {
          const enabled = yield* Config.Boolean('USER_ALLOWANCE_ENABLED').pipe(
            Config.withDefault(false),
          )
          if (!enabled) return Option.none()

          const limit = yield* Config.schema(LlmUsageLimitFromUsd, 'USER_ALLOWANCE_USD')
          return Option.some(limit)
        }),
      ),
    ),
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
          const urls = yield* AppQueues.decodeUrls(AppEnv.QUEUE_URLS)
          return AppQueues.layerSendFromUrls(urls)
        }),
      ),
      DatabaseClient.layerClientFromUrl(AppEnv.DATABASE_URL),
      Layer.succeed(SecureCookie, false),
    ]),
    Layer.provide(MessageQueue.layerClient),
  )
}

export { SecureCookie }
