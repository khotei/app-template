import { Effect } from 'effect'
import { HttpApiBuilder } from 'effect/http-api'

import { ChatController } from '#ui-learning/api/chat-controller.service'
import { Api } from '#ui-learning/api/chat.http'

export const ChatHandler = HttpApiBuilder.group(
  Api,
  'chats',
  Effect.fnUntraced(function* (handlers) {
    const chats = yield* ChatController

    return handlers.handleAll({
      ask: Effect.fn('ChatHandler.ask')(({ params, payload }) =>
        chats.ask(params.chatId, payload.text),
      ),
      get: Effect.fn('ChatHandler.get')(({ params }) => chats.getOne(params.chatId)),
      search: Effect.fn('ChatHandler.search')(({ query }) => chats.list(query)),
    })
  }),
)
