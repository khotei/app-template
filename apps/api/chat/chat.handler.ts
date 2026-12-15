import { Array as Arr, Effect } from 'effect'
import { HttpApiBuilder } from 'effect/http-api'

import { UserChatFacade, UserMessageFacade, UserRunFacade } from '@app-template/application/chat'

import { Api } from '#api/api.http'
import { ChatMapper } from '#api/chat/chat.mapper'
import { Identity } from '#api/identity/identity.middleware'

export const ChatHandler = HttpApiBuilder.group(
  Api,
  'chats',
  Effect.fnUntraced(function* (handlers) {
    const userChats = yield* UserChatFacade
    const userMessages = yield* UserMessageFacade
    const userRuns = yield* UserRunFacade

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
      ask: Effect.fn('ChatHandler.ask')(function* ({ params, payload }) {
        const identity = yield* Identity
        return yield* userChats.ask({ id: params.chatId, userId: identity.userId }, payload.text)
      }),
      retryRun: Effect.fn('ChatHandler.retryRun')(function* ({ params }) {
        const identity = yield* Identity
        return yield* userChats.retry({ id: params.chatId, userId: identity.userId })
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
