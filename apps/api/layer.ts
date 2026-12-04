import { BunCrypto } from '@effect/platform-bun'
import { Effect, Layer } from 'effect'
import { HttpRouter } from 'effect/http'
import { HttpApiBuilder } from 'effect/http-api'

import {
  AskChatService,
  ChatInitializedQueue,
  ChatService,
  MessageRetriedQueue,
  MessageService,
  RunService,
  UserMessageCreatedQueue,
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

/**
 * The queue `askChat` sends a new chat's event on, which it reads per request: the routes' own
 * leaf, which their root provides.
 */
const ChatInitializedQueueOfRoutes = Layer.effect(
  ChatInitializedQueue,
  Effect.gen(function* () {
    return yield* ChatInitializedQueue
  }),
)

const ApiServices = Layer.mergeAll(
  AskChatService.layer,
  ChatService.layer,
  MessageService.layer,
  RunService.layer,
  IdentityService.layer,
  ChatInitializedQueueOfRoutes,
)

/**
 * The api's routes with the services their handlers read, over the repositories, the transaction,
 * the event queues and the crypto its root provides. A handler group yields its services
 * when it is built, a use case a handler calls reads its own per request, so both get them.
 */
export const ApiRoutes = HttpApiBuilder.layer(Api).pipe(
  Layer.provide([HealthHandler, IdentityHandler, ChatHandler]),
  Layer.provide([IdentityMiddlewareLayer, SchemaErrorsLayer]),
  HttpRouter.provideRequest(ApiServices),
  Layer.provide(ApiServices),
)

/**
 * Each of the api's event queues over SQS, to the URL its setting holds: a process's and the
 * e2e's. The api's Lambda builds its own over its bindings, in `runtime/functions/api.function.ts`.
 */
export const ApiQueues = Layer.mergeAll(
  UserMessageCreatedQueue.layer,
  MessageRetriedQueue.layer,
  ChatInitializedQueue.layer,
)

/**
 * The api's routes over Postgres's repositories, the transaction and Bun's crypto, leaving the
 * leaves to its root: the database's client, the event queues and the HTTP platform.
 */
export const ApiApp = ApiRoutes.pipe(
  Layer.provide([PostgresRepositories, Transaction.layer, BunCrypto.layer]),
  Layer.provide(Db.layer),
)
