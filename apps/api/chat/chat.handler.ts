import { Array as Arr, Effect } from 'effect'
import { HttpApiBuilder } from 'effect/http-api'

import { ChatMessager, UserChatController } from '@app-template/application/chat'
import { Api, Identity } from '@app-template/rest-api'

import { ChatMapper } from '#api/chat/chat.mapper'

export const ChatHandler = HttpApiBuilder.group(
  Api,
  'chats',
  Effect.fnUntraced(function* (handlers) {
    const userChats = yield* UserChatController
    const messager = yield* ChatMessager

    return handlers.handleAll({
      ask: Effect.fn('ChatHandler.ask')(function* ({ params, payload }) {
        const identity = yield* Identity
        const chat = yield* userChats.getOne({ id: params.chatId, userId: identity.userId })
        return yield* messager.ask(chat, payload.text)
      }),
      create: Effect.fn('ChatHandler.create')(
        function* () {
          const identity = yield* Identity
          return yield* userChats.create(identity.userId)
        },
        Effect.map((chat) => ChatMapper.build(chat)),
      ),
      delete: Effect.fn('ChatHandler.delete')(function* ({ params }) {
        const identity = yield* Identity
        yield* userChats.delete({ id: params.chatId, userId: identity.userId })
      }),
      get: Effect.fn('ChatHandler.get')(
        function* ({ params }) {
          const identity = yield* Identity
          return yield* userChats.getOne({ id: params.chatId, userId: identity.userId })
        },
        Effect.map((chat) => ChatMapper.build(chat)),
      ),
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
      list: Effect.fn('ChatHandler.list')(
        function* () {
          const identity = yield* Identity
          return yield* userChats.list(identity.userId)
        },
        Effect.map((chats) => Arr.map(chats, (chat) => ChatMapper.build(chat))),
      ),
      listMessages: Effect.fn('ChatHandler.listMessages')(function* ({ params }) {
        const identity = yield* Identity
        return yield* userChats.getMessages({ chatId: params.chatId, userId: identity.userId })
      }),
      rename: Effect.fn('ChatHandler.rename')(
        function* ({ params, payload }) {
          const identity = yield* Identity
          return yield* userChats.rename(
            { id: params.chatId, userId: identity.userId },
            payload.title,
          )
        },
        Effect.map((chat) => ChatMapper.build(chat)),
      ),
      retryRun: Effect.fn('ChatHandler.retryRun')(function* ({ params }) {
        const identity = yield* Identity
        const chat = yield* userChats.getOne({ id: params.chatId, userId: identity.userId })
        return yield* messager.retry(chat)
      }),
    })
  }),
)
