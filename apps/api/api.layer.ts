import { BunCrypto } from '@effect/platform-bun'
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
import { logLevel } from '@app-template/kernel/config'
import { Database } from '@app-template/kernel/data'

import { ChatHandler } from '#api/chat/chat.handler'
import { HealthHandler } from '#api/health/health.handler'
import { IdentityHandler } from '#api/identity/identity.handler'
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
).pipe(Layer.provide(BunCrypto.layer), Layer.provide(Database.layer))

/**
 * The api's routes over their services, the chat's event queue and the log level `LOG_LEVEL`
 * names, read as it is built. It leaves to its root the leaves that differ by host: the queue's
 * sender, the database's client, the HTTP platform, and `SecureCookie` where the page is served
 * over http.
 */
export const ApiApp = ApiRoutes.pipe(
  Layer.provide(ApiServices),
  Layer.provide(ChatEventQueue.layer),
  Layer.provide(Layer.effect(References.MinimumLogLevel, logLevel)),
)

export { SecureCookie } from '#api/identity/identity.handler'
