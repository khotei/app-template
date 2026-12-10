import { Array as Arr, Effect, Layer, Option } from 'effect'
import { HttpApiBuilder } from 'effect/http-api'

import {
  AskChatService,
  type ChatError,
  ChatService,
  MessageService,
  RunService,
} from '@app-template/application/chat'
import { Api, Identity } from '@app-template/application/http-api'
import { AskChatUseCase } from '@app-template/application/use-cases'

import { buildApiChat } from '#api/chat/chat.mapper'

/**
 * Fails with the chat not found, the reason every endpoint in a chat lists; these endpoints' flows
 * raise no other reason of the module's error.
 */
const failChatNotFound = <A, E, R>(self: Effect.Effect<A, E | ChatError, R>) =>
  Effect.catchReason(
    self,
    'ChatError',
    'ChatNotFoundError',
    (reason) => Effect.fail(reason),
    (reason) => Effect.die(reason),
  )

/**
 * The chat's services and use case its handlers read, each by its `layerNoDeps`, leaving open the
 * leaves the api's root provides: the repositories, the transaction and the message queue.
 */
const ChatHandlerServices = AskChatUseCase.layerNoDeps.pipe(
  Layer.provideMerge(AskChatService.layerNoDeps),
  Layer.provideMerge(
    Layer.mergeAll(ChatService.layerNoDeps, MessageService.layerNoDeps, RunService.layerNoDeps),
  ),
)

export const ChatHandler = HttpApiBuilder.group(
  Api,
  'chats',
  Effect.fnUntraced(function* (handlers) {
    const chatService = yield* ChatService
    const messageService = yield* MessageService
    const runService = yield* RunService
    const askService = yield* AskChatService
    const askUseCase = yield* AskChatUseCase

    return handlers.handleAll({
      create: Effect.fn('ChatHandler.create')(
        function* () {
          const identity = yield* Identity
          return yield* chatService.create(identity.userId)
        },
        Effect.map((chat) => buildApiChat(chat)),
      ),
      list: Effect.fn('ChatHandler.list')(
        function* () {
          const identity = yield* Identity
          return yield* chatService.list(identity.userId)
        },
        Effect.map((chats) => Arr.map(chats, (chat) => buildApiChat(chat))),
      ),
      get: Effect.fn('ChatHandler.get')(
        function* ({ params }) {
          const identity = yield* Identity
          return yield* chatService.getOne({ id: params.chatId, userId: identity.userId })
        },
        failChatNotFound,
        Effect.map((chat) => buildApiChat(chat)),
      ),
      rename: Effect.fn('ChatHandler.rename')(
        function* ({ params, payload }) {
          const identity = yield* Identity
          return yield* chatService.update(
            { title: Option.some(payload.title) },
            { id: params.chatId, userId: identity.userId },
          )
        },
        failChatNotFound,
        Effect.map((chat) => buildApiChat(chat)),
      ),
      delete: Effect.fn('ChatHandler.delete')(function* ({ params }) {
        const identity = yield* Identity
        yield* chatService.delete({ id: params.chatId, userId: identity.userId })
      }, failChatNotFound),
      listMessages: Effect.fn('ChatHandler.listMessages')(function* ({ params }) {
        const identity = yield* Identity
        yield* chatService.getOne({ id: params.chatId, userId: identity.userId })
        return yield* messageService.getMany({ chatId: params.chatId })
      }, failChatNotFound),
      ask: Effect.fn('ChatHandler.ask')(
        function* ({ params, payload }) {
          const identity = yield* Identity
          return yield* askUseCase.ask({ id: params.chatId, userId: identity.userId }, payload.text)
        },
        Effect.catchReasons(
          'ChatError',
          {
            ChatNotFoundError: (reason) => Effect.fail(reason),
            ChatBusyError: (reason) => Effect.fail(reason),
          },
          (reason) => Effect.die(reason),
        ),
      ),
      retryRun: Effect.fn('ChatHandler.retryRun')(
        function* ({ params }) {
          const identity = yield* Identity
          return yield* askService.retry({ id: params.chatId, userId: identity.userId })
        },
        Effect.catchReasons(
          'ChatError',
          {
            ChatNotFoundError: (reason) => Effect.fail(reason),
            RunNotRetryableError: (reason) => Effect.fail(reason),
          },
          (reason) => Effect.die(reason),
        ),
      ),
      getMessage: Effect.fn('ChatHandler.getMessage')(
        function* ({ params }) {
          const identity = yield* Identity
          return yield* messageService.getOne({
            id: params.messageId,
            chatId: params.chatId,
            userId: identity.userId,
          })
        },
        Effect.catchReason(
          'ChatError',
          'MessageNotFoundError',
          (reason) => Effect.fail(reason),
          (reason) => Effect.die(reason),
        ),
      ),
      getRun: Effect.fn('ChatHandler.getRun')(
        function* ({ params }) {
          const identity = yield* Identity
          return yield* runService.getOne({
            id: params.runId,
            chatId: params.chatId,
            userId: identity.userId,
          })
        },
        Effect.catchReason(
          'ChatError',
          'RunNotFoundError',
          (reason) => Effect.fail(reason),
          (reason) => Effect.die(reason),
        ),
      ),
    })
  }),
).pipe(Layer.provide(ChatHandlerServices))
