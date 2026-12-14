import { Array as Arr, Effect } from 'effect'
import { HttpApiBuilder } from 'effect/http-api'

import {
  AskChatService,
  UserChatService,
  UserMessageService,
  UserRunService,
} from '@app-template/application/chat'
import { Api, Identity } from '@app-template/application/http-api'

import { ChatMapper } from '#api/chat/chat.mapper'

export const ChatHandler = HttpApiBuilder.group(
  Api,
  'chats',
  Effect.fnUntraced(function* (handlers) {
    const userChats = yield* UserChatService
    const userMessages = yield* UserMessageService
    const userRuns = yield* UserRunService
    const asks = yield* AskChatService

    return handlers.handleAll({
      create: Effect.fn('ChatHandler.create')(
        function* () {
          const identity = yield* Identity
          return yield* userChats.create(identity.userId)
        },
        Effect.map((chat) => ChatMapper.build(chat)),
      ),
      list: Effect.fn('ChatHandler.list')(
        function* () {
          const identity = yield* Identity
          return yield* userChats.list(identity.userId)
        },
        Effect.map((chats) => Arr.map(chats, (chat) => ChatMapper.build(chat))),
      ),
      get: Effect.fn('ChatHandler.get')(
        function* ({ params }) {
          const identity = yield* Identity
          return yield* userChats.getOne({ id: params.chatId, userId: identity.userId })
        },
        Effect.map((chat) => ChatMapper.build(chat)),
      ),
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
      delete: Effect.fn('ChatHandler.delete')(function* ({ params }) {
        const identity = yield* Identity
        yield* userChats.delete({ id: params.chatId, userId: identity.userId })
      }),
      listMessages: Effect.fn('ChatHandler.listMessages')(function* ({ params }) {
        const identity = yield* Identity
        return yield* userMessages.getMany({ chatId: params.chatId, userId: identity.userId })
      }),
      // The read of the chat it asks in, for its user, then the ask (handlers.md).
      ask: Effect.fn('ChatHandler.ask')(function* ({ params, payload }) {
        const identity = yield* Identity
        const chat = yield* userChats.getOne({ id: params.chatId, userId: identity.userId })
        return yield* asks.ask(chat, payload.text)
      }),
      retryRun: Effect.fn('ChatHandler.retryRun')(function* ({ params }) {
        const identity = yield* Identity
        return yield* asks.retry({ id: params.chatId, userId: identity.userId })
      }),
      getMessage: Effect.fn('ChatHandler.getMessage')(function* ({ params }) {
        const identity = yield* Identity
        return yield* userMessages.getOne({
          id: params.messageId,
          chatId: params.chatId,
          userId: identity.userId,
        })
      }),
      getRun: Effect.fn('ChatHandler.getRun')(function* ({ params }) {
        const identity = yield* Identity
        return yield* userRuns.getOne({
          id: params.runId,
          chatId: params.chatId,
          userId: identity.userId,
        })
      }),
    })
  }),
)
