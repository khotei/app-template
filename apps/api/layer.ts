import { BunCrypto } from '@effect/platform-bun'
import { Layer } from 'effect'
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
import { AskChatUseCase } from '@app-template/application/use-cases'
import { Db } from '@app-template/kernel/data'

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
 * Each of the api's event queues over SQS, to the URL its setting holds: a process's and the
 * e2e's. The api's Lambda builds its own over its bindings, in `runtime/functions/api.function.ts`.
 */
export const ApiQueues = Layer.mergeAll(
  UserMessageCreatedQueue.layer,
  MessageRetriedQueue.layer,
  ChatInitializedQueue.layer,
)

/**
 * The api's routes over their services and use case, which bring Postgres's repositories and the
 * transaction, and Bun's crypto, leaving the leaves to its root: the database's client, the event
 * queues and the HTTP platform.
 */
export const ApiApp = ApiRoutes.pipe(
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
