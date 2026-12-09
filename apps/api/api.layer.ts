import { BunCrypto } from '@effect/platform-bun'
import { SQSService } from '@effect-aws/client-sqs'
import { Layer, References } from 'effect'
import { HttpApiBuilder } from 'effect/http-api'

import {
  AskChatService,
  ChatEventQueue,
  ChatService,
  MessageService,
  RunService,
} from '@app-template/application/chat'
import { Api } from '@app-template/application/http-api'
import { IdentityService } from '@app-template/application/identity'
import { AskChatUseCase } from '@app-template/application/use-cases'
import { AppEnv, logLevel } from '@app-template/kernel/config'
import { DatabaseClient } from '@app-template/kernel/data'
import { QueueSender } from '@app-template/packages/aws/queue'

import { ChatHandler } from '#api/chat/chat.handler'
import { HealthHandler } from '#api/health/health.handler'
import { IdentityHandler, SecureCookie } from '#api/identity/identity.handler'
import { IdentityMiddlewareLayer } from '#api/identity/identity.layer'
import { SchemaErrorsLayer } from '#api/shared/request.layer'

/**
 * The api's routes, leaving open the services and the use case their handlers read, which each
 * handler group yields when it is built.
 */
export const ApiRoutes = HttpApiBuilder.layer(Api).pipe(
  Layer.provide([HealthHandler, IdentityHandler, ChatHandler]),
  Layer.provide([IdentityMiddlewareLayer, SchemaErrorsLayer]),
)

/**
 * The services and the use case the api's routes read, over Postgres's repositories and the
 * transaction, and Bun's crypto, leaving open the database's client and the chat's event queue.
 */
export const ApiServices = Layer.mergeAll(
  AskChatUseCase.layer,
  AskChatService.layer,
  ChatService.layer,
  MessageService.layer,
  RunService.layer,
  IdentityService.layer,
).pipe(Layer.provide(BunCrypto.layer), Layer.provide(DatabaseClient.layer))

/** The api's layers: the one every host builds on, and the process's. A Lambda's is its entry's. */
export class ApiApp {
  /**
   * The api's routes over their services, the chat's event queue and the log level `LOG_LEVEL`
   * names, read as it is built. It leaves open the leaves that differ by host: the queue's
   * sender, the database's client, the HTTP platform, and `SecureCookie` where the page is served
   * over http.
   */
  static readonly layer = ApiRoutes.pipe(
    Layer.provide(ApiServices),
    Layer.provide(ChatEventQueue.layer),
    Layer.provide(Layer.effect(References.MinimumLogLevel, logLevel)),
  )

  /**
   * `layer` in a process, over the settings the stack writes (`AppEnv`): the queue's sender, one
   * pool for the process's life, the cookie not `Secure`, as the page is served over http. The SQS
   * client reads floci's address, region and credentials from the environment itself. It leaves
   * open the HTTP server, which the process's entry gives: here it would join every Lambda's
   * bundle, which imports this file.
   */
  static readonly layerProcess = ApiApp.layer.pipe(
    Layer.provide([
      QueueSender.layerSqsConfig({
        [ChatEventQueue.queue.name]: AppEnv.CHAT_EVENTS_QUEUE_URL.config,
      }),
      DatabaseClient.layerClientFromUrl(AppEnv.DATABASE_URL.config),
      Layer.succeed(SecureCookie, false),
    ]),
    // WORKAROUND(no issue): floci's queue URLs are https and its endpoint http, so the client sends
    // to the endpoint, not the URL's host; it goes when floci's URLs name its endpoint.
    Layer.provide(SQSService.layer({ useQueueUrlAsEndpoint: false })),
  )
}

export { SecureCookie }
