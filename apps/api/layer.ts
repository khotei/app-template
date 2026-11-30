import { BunCrypto } from '@effect/platform-bun'
import { Layer } from 'effect'
import { HttpRouter } from 'effect/http'
import { HttpApiBuilder } from 'effect/http-api'

import {
  AskChatService,
  ChatQueue,
  ChatService,
  MessageService,
  RunService,
} from '@app-template/application/chat'
import { Api } from '@app-template/application/http-api'
import { IdentityService } from '@app-template/application/identity'
import { Db, PostgresRepositories } from '@app-template/kernel/data'
import { Transaction } from '@app-template/packages/db'

import { ChatHandler } from '#api/chat/chat.handler'
import { HealthHandler } from '#api/health/health.handler'
import { IdentityHandler } from '#api/identity/identity.handler'
import { IdentityMiddlewareLayer } from '#api/identity/identity.layer'
import { SchemaErrorsLayer } from '#api/shared/request.layer'

const ApiServices = Layer.mergeAll(
  AskChatService.layer,
  ChatQueue.layer,
  ChatService.layer,
  MessageService.layer,
  RunService.layer,
  IdentityService.layer,
)

/**
 * The api's routes with the services their handlers read, over the repositories, the transaction,
 * the queue's sender and the crypto its root provides. A handler group yields its services
 * when it is built, a use case a handler calls reads its own per request, so both get them.
 */
export const ApiRoutes = HttpApiBuilder.layer(Api).pipe(
  Layer.provide([HealthHandler, IdentityHandler, ChatHandler]),
  Layer.provide([IdentityMiddlewareLayer, SchemaErrorsLayer]),
  HttpRouter.provideRequest(ApiServices),
  Layer.provide(ApiServices),
)

/**
 * The api's routes over Postgres's repositories, the transaction and Bun's crypto, leaving the
 * leaves to its root: the database's client, the queue's sender and the HTTP platform.
 */
export const ApiApp = ApiRoutes.pipe(
  Layer.provide([PostgresRepositories, Transaction.layer, BunCrypto.layer]),
  Layer.provide(Db.layer),
)
