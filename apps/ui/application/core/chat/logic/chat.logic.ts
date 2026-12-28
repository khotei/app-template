import { Schema } from 'effect'
import { Component, UiSchema } from 'effect/ui'

import { ChatId } from '#chat/domain/chat/chat.util'
import { ChatNews, ChatNewsPolicy } from '#chat/logic/chat-news.logic'
import { ChatScreenPolicy } from '#chat/logic/chat-screen.logic'
import { ListMessages } from '#chat/queries/list-messages.query'

const ChatLogicMessage = UiSchema.TaggedEnum({ ChangedMessages: {} })

/**
 * One open chat without its view, which each interface adds: it draws the messages itself and takes
 * by a slot what stands in their place, or under them, while there is no more to read.
 */
export const ChatLogic = Component.define({
  message: ChatLogicMessage,
  model: Schema.Struct({ news: ChatNews }),
  name: 'Chat',
  props: Schema.Struct({ chatId: ChatId }),
  queries: {
    messages: {
      args: ({ props }) => props,
      onChange: () => ChatLogicMessage.ChangedMessages(),
      query: ListMessages,
    },
  },
  restore: false,
  slots: ['loading', 'notFound', 'unavailable'],
}).logic({
  init: () => ({ news: 'none' }),
  update: {
    ChangedMessages: ($) =>
      $.set({
        news: ChatNewsPolicy.build($.model.news, ChatScreenPolicy.build($.queries.messages)),
      }),
  },
})
