import { BunCrypto } from '@effect/platform-bun'
import { Layer } from 'effect'
import { HttpApiBuilder } from 'effect/http-api'

import {
  AskChatService,
  ChatService,
  MessageService,
  RunService,
} from '@app-template/application/chat'
import { Api } from '@app-template/application/http-api'
import { IdentityService } from '@app-template/application/identity'
import { AskChatUseCase } from '@app-template/application/use-cases'
import { Db } from '@app-template/kernel/data'

import { ChatHandler } from '#api/chat/chat.handler'
import { HealthHandler } from '#api/health/health.handler'
import { layerIdentityHandler } from '#api/identity/identity.handler'
import { IdentityMiddlewareLayer } from '#api/identity/identity.layer'
import { SchemaErrorsLayer } from '#api/shared/request.layer'

/** What the root that serves the api says of how it serves it. */
export interface ApiOptions {
  /** Whether the identity's cookie is `Secure`: true where the api is served over HTTPS alone. */
  readonly secureCookie: boolean
}

/**
 * The api's routes, leaving open the services and the use case their handlers read, which each
 * handler group yields when it is built.
 */
export const layerApiRoutes = (options: ApiOptions) =>
  HttpApiBuilder.layer(Api).pipe(
    Layer.provide([HealthHandler, layerIdentityHandler(options), ChatHandler]),
    Layer.provide([IdentityMiddlewareLayer, SchemaErrorsLayer]),
  )

/**
 * The api's routes over their services and use case, which bring Postgres's repositories and the
 * transaction, and Bun's crypto, leaving the leaves to its root: the database's client, the chat's
 * event queue and the HTTP platform.
 */
export const layerApiApp = (options: ApiOptions) =>
  layerApiRoutes(options).pipe(
    Layer.provide([
      AskChatUseCase.layer,
      AskChatService.layer,
      ChatService.layer,
      MessageService.layer,
      RunService.layer,
      IdentityService.layer,
    ]),
    Layer.provide(BunCrypto.layer),
    Layer.provide(Db.layer),
  )
