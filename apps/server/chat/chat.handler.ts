import { Effect, Option } from 'effect'
import { HttpApiBuilder } from 'effect/http-api'

import { Api, Identity } from '@app-template/api/rest'
import { UserChatController } from '@app-template/core/chat'

export const ChatHandler = HttpApiBuilder.group(
  Api,
  'chats',
  Effect.fnUntraced(function* (handlers) {
    const userChats = yield* UserChatController

    return handlers.handleAll({
      askMessage: Effect.fn('ChatHandler.askMessage')(function* ({ params, payload }) {
        const identity = yield* Identity
        return yield* userChats.askMessage(
          { id: params.chatId, userId: identity.userId },
          payload.text,
        )
      }),
      cancelRun: Effect.fn('ChatHandler.cancelRun')(function* ({ params }) {
        const identity = yield* Identity
        return yield* userChats.cancelRun({
          chatId: params.chatId,
          id: params.runId,
          userId: identity.userId,
        })
      }),
      create: Effect.fn('ChatHandler.create')(function* ({ payload }) {
        const identity = yield* Identity
        return yield* userChats.createChat(
          { title: Option.fromUndefinedOr(payload.title), userId: identity.userId },
          payload.message.text,
        )
      }),
      delete: Effect.fn('ChatHandler.delete')(function* ({ params }) {
        const identity = yield* Identity
        yield* userChats.deleteChat({ id: params.chatId, userId: identity.userId })
      }),
      get: Effect.fn('ChatHandler.get')(function* ({ params }) {
        const identity = yield* Identity
        return yield* userChats.getChat({ id: params.chatId, userId: identity.userId })
      }),
      getMessage: Effect.fn('ChatHandler.getMessage')(function* ({ params }) {
        const identity = yield* Identity
        return yield* userChats.getMessage({
          chatId: params.chatId,
          id: params.messageId,
          userId: identity.userId,
        })
      }),
      getRun: Effect.fn('ChatHandler.getRun')(function* ({ params }) {
        const identity = yield* Identity
        return yield* userChats.getRun({
          chatId: params.chatId,
          id: params.runId,
          userId: identity.userId,
        })
      }),
      list: Effect.fn('ChatHandler.list')(function* ({ query }) {
        const identity = yield* Identity
        return yield* userChats.listChats({ userId: identity.userId }, query.cursor)
      }),
      listMessages: Effect.fn('ChatHandler.listMessages')(function* ({ params, query }) {
        const identity = yield* Identity
        return yield* userChats.listMessages(
          { id: params.chatId, userId: identity.userId },
          query.cursor,
        )
      }),
      rename: Effect.fn('ChatHandler.rename')(function* ({ params, payload }) {
        const identity = yield* Identity
        return yield* userChats.renameChat(
          { id: params.chatId, userId: identity.userId },
          payload.title,
        )
      }),
      retryMessage: Effect.fn('ChatHandler.retryMessage')(function* ({ params }) {
        const identity = yield* Identity
        return yield* userChats.retryMessage({ id: params.chatId, userId: identity.userId })
      }),
    })
  }),
)
