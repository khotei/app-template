import { Schema } from 'effect'
import { HttpApi, HttpApiEndpoint, HttpApiGroup } from 'effect/http-api'

import { AskText, ChatId, ChatView, FoundChat, RunActiveError } from '#ui-learning/api/chat.model'
import { ShareHttp } from '#ui-learning/api/share.http'

export const chatsPath = '/chats'

export class ChatHttp extends HttpApiGroup.make('chats').add(
  HttpApiEndpoint.get('search', chatsPath, {
    query: { title: Schema.String },
    success: Schema.Array(FoundChat),
  }),
  HttpApiEndpoint.get('get', `${chatsPath}/:chatId`, {
    params: { chatId: ChatId },
    success: ChatView,
  }),
  HttpApiEndpoint.post('ask', `${chatsPath}/:chatId/messages`, {
    error: RunActiveError,
    params: { chatId: ChatId },
    payload: Schema.Struct({ text: AskText }),
  }),
) {}

/** What the page and the api agree on: the client and the handlers are both made from it. */
export class Api extends HttpApi.make('LessonsApi').add(ChatHttp).add(ShareHttp) {}
