import { Effect } from 'effect'
import { HttpApiBuilder } from 'effect/http-api'

import { UserChatController } from '@app-template/application/chat'
import { Api, Identity } from '@app-template/rest-api'

export const ChatHandler = HttpApiBuilder.group(
  Api,
  'chats',
  Effect.fnUntraced(function* (handlers) {
    const userChats = yield* UserChatController

    return handlers.handleAll({
      ask: Effect.fn('ChatHandler.ask')(function* ({ params, payload }) {
        const identity = yield* Identity
        return yield* userChats.askMessage(identity.userId, params.chatId, payload.text)
      }),
      create: Effect.fn('ChatHandler.create')(function* () {
        const identity = yield* Identity
        return yield* userChats.createChat(identity.userId)
      }),
      delete: Effect.fn('ChatHandler.delete')(function* ({ params }) {
        const identity = yield* Identity
        yield* userChats.deleteChat(identity.userId, params.chatId)
      }),
      get: Effect.fn('ChatHandler.get')(function* ({ params }) {
        const identity = yield* Identity
        return yield* userChats.getChat(identity.userId, params.chatId)
      }),
      getMessage: Effect.fn('ChatHandler.getMessage')(function* ({ params }) {
        const identity = yield* Identity
        return yield* userChats.getMessage(identity.userId, params.chatId, params.messageId)
      }),
      getRun: Effect.fn('ChatHandler.getRun')(function* ({ params }) {
        const identity = yield* Identity
        return yield* userChats.getRun(identity.userId, params.chatId, params.runId)
      }),
      list: Effect.fn('ChatHandler.list')(function* () {
        const identity = yield* Identity
        return yield* userChats.listChats(identity.userId)
      }),
      listMessages: Effect.fn('ChatHandler.listMessages')(function* ({ params }) {
        const identity = yield* Identity
        return yield* userChats.listMessages(identity.userId, params.chatId)
      }),
      rename: Effect.fn('ChatHandler.rename')(function* ({ params, payload }) {
        const identity = yield* Identity
        return yield* userChats.renameChat(identity.userId, params.chatId, payload.title)
      }),
      retryRun: Effect.fn('ChatHandler.retryRun')(function* ({ params }) {
        const identity = yield* Identity
        return yield* userChats.retryMessage(identity.userId, params.chatId)
      }),
    })
  }),
)
