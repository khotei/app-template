import { Array as Arr, Duration, Option, Schema, Stream } from 'effect'
import { Component, Subscription, UiSchema } from 'effect/ui'
import { Html } from 'effect/ui/html'

import { ChatId } from '@app-template/domain/chat'
import { ChatText, ListMessages } from '@app-template/ui/headless/chat'
import { MessageList, PageFrame } from '@app-template/ui/web-kit'

import { AskForm, AskFormBroken, AssistantNote } from '#chat'
import { ChatScreen, ChatScreenPolicy } from '#features/chat/chat-screen.logic'
import { ChatMessage } from '#features/chat/elements/chat-message/chat-message.view'
import { ChatNews, ChatNewsPolicy } from '#features/chat/elements/chat-news/chat-news.logic'
import { ChatNewsLine } from '#features/chat/elements/chat-news/chat-news.view'

const ChatComponentMessage = UiSchema.TaggedEnum({ ChangedMessages: {} })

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
 * An open chat: its messages, what stands under them in the state it is in, and the form that asks
 * on, which a chat that was never there has none of. A slot gives what stands in the messages'
 * place, or under them, while there is no more to read.
 */
export const ChatNoDeps = Html.component({
  message: ChatComponentMessage,
  model: Schema.Struct({ news: ChatNews }),
  name: 'Chat',
  props: Schema.Struct({ chatId: ChatId }),
  queries: {
    messages: {
      args: ({ props }) => props,
      onChange: () => ChatComponentMessage.ChangedMessages(),
      query: ListMessages,
    },
  },
  restore: false,
  slots: ['loading', 'notFound', 'unavailable'],
}).make({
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
  view: (h, { news }) => {
    const screen = ChatScreenPolicy.build(h.queries.messages)
    const Slot = h.div.class('self-center', Arr.isReadonlyArrayEmpty(screen.messages) && 'my-auto')

    return PageFrame(h, {
      content: [
        h.div.class('flex grow flex-col gap-6 pt-3 pb-6 md:pt-6').children(
          ChatNewsLine(h, news),
          MessageList(h)
            .class('gap-6')
            .children(Arr.map(screen.messages, (message) => ChatMessage(h, message))),
          ChatScreen.match(screen, {
            Loading: () => Slot.children(h.slots.loading),
            NotFound: () => Slot.children(h.slots.notFound),
            Ready: () => false as const,
            Replying: () => h.p.class('text-muted-foreground').children(ChatText.thinking),
            Unavailable: () => Slot.children(h.slots.unavailable),
            UserUnknown: () => false as const,
          }),
        ),
      ],
      foot: ChatScreenPolicy.hasForm(screen)
        ? [
            h.div.class('flex flex-col gap-2').children(
              AskForm(h, {
                fallback: () => AskFormBroken(h),
                props: {
                  chatId: Option.some(h.props.chatId),
                  takesAsk: ChatScreenPolicy.isOpenToAsk(screen),
                },
              }),
              // Over the shadow of the form's box, which would dim the words.
              AssistantNote(h).class('relative'),
            ),
          ]
        : undefined,
      opensAt: 'end',
    })
  },
})

export const Chat = Component.provide(ChatNoDeps, ListMessages.layer, { server: false })
