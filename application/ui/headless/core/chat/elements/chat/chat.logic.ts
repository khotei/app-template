import { Duration, Option, Schema, Stream } from 'effect'
import { Component, Subscription, UiSchema } from 'effect/ui'

import { ChatId } from '@app-template/domain/chat'

import { ChatNews, ChatNewsPolicy } from '#headless/chat/elements/chat/chat-news.logic'
import { ChatScreenPolicy } from '#headless/chat/elements/chat/chat-screen.logic'
import { ListMessages } from '#headless/chat/queries/list-messages.query'

const ChatLogicMessage = UiSchema.TaggedEnum({ ChangedMessages: {} })

/** Reads the chat's messages again every `wait` milliseconds, for as long as the chat asks for it. */
const readAgain = (chatId: ChatId, wait: number) =>
  Subscription.make('ReadAgain', [chatId, wait], () =>
    Stream.tick(wait).pipe(
      Stream.drop(1),
      Stream.mapEffect(() => ListMessages.invalidate({ chatId })),
      Stream.drain,
    ),
  )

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
  // The wait starts as a read ends, so none falls due while one is under way.
  subscriptions: ({ props, queries }) =>
    queries.messages.waiting
      ? []
      : Option.match(ChatScreenPolicy.findNextRead(ChatScreenPolicy.build(queries.messages)), {
          onNone: () => [],
          onSome: (wait) => [readAgain(props.chatId, Duration.toMillis(wait))],
        }),
  update: {
    ChangedMessages: ($) =>
      $.set({
        news: ChatNewsPolicy.build($.model.news, ChatScreenPolicy.build($.queries.messages)),
      }),
  },
})
