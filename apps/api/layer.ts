import { BunCrypto } from '@effect/platform-bun'
import { SQSService } from '@effect-aws/client-sqs'
import { Effect, Layer, References } from 'effect'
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
import { chatEventsQueueUrl, logLevel } from '@app-template/kernel/config'
import { Db } from '@app-template/kernel/data'
import { QueueError, QueueSender } from '@app-template/packages/aws/queue'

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
).pipe(Layer.provide(BunCrypto.layer), Layer.provide(Db.layer))

/**
 * The queue's sender over SQS to the queue at `CHAT_EVENTS_QUEUE_URL`, whatever queue a send
 * names: a bridge until the stack binds the sender to each queue.
 */
const ChatQueueSender = Layer.effect(
  QueueSender,
  Effect.gen(function* () {
    const sqs = yield* SQSService
    const QueueUrl = yield* chatEventsQueueUrl
    const send = (_queue: string, MessageBody: string) =>
      sqs.sendMessage({ QueueUrl, MessageBody }).pipe(
        Effect.asVoid,
        Effect.mapError((cause) => new QueueError({ cause })),
      )
    return { send }
  }),
)

/**
 * The api's routes over their services and their leaves, each reading its settings from the
 * environment as it is built: the chat's event queue on `CHAT_EVENTS_QUEUE_URL`, at the log level
 * `LOG_LEVEL` names. It leaves to its root the database's client, whose pool a process holds once
 * and a Lambda per invocation, and the HTTP platform. The SQS client reads its region and endpoint
 * from the environment itself and sends to that endpoint, not to the queue URL's host, as floci's
 * queue URLs are https and its endpoint http.
 */
export const ApiApp = ApiRoutes.pipe(
  Layer.provide(ApiServices),
  Layer.provide(ChatEventQueue.layer),
  Layer.provide(ChatQueueSender),
  Layer.provide(SQSService.layer({ useQueueUrlAsEndpoint: false })),
  Layer.provide(Layer.effect(References.MinimumLogLevel, logLevel)),
)
