import { Array as Arr, Duration, Option, Schema, Stream } from 'effect'
import { Component, Subscription, UiSchema } from 'effect/ui'
import { Html } from 'effect/ui/html'

import { ChatId } from '@app-template/domain/chat'
import {
  ChatNews,
  ChatNewsPolicy,
  ChatPresentation,
  ChatPresentationPolicy,
  ChatText,
  ListMessages,
} from '@app-template/ui/chat'
import { InlineAlert, PageFrame, Spinner } from '@app-template/ui/web-kit'

import { AskForm, AskFormBroken, AssistantNote, MessageList } from '#chat'
import { OlderMessages } from '#features/chat/components/older-messages/older-messages.component'
import { ChatMessage } from '#features/chat/elements/chat-message/chat-message.view'
import { ChatNewsLine } from '#features/chat/elements/chat-news/chat-news.view'
import { PagesRoute } from '#pages/pages.route'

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
 * on, which a chat that was never there has none of.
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
}).make({
  init: () => ({ news: 'none' }),
  // The wait starts as a read ends, so none falls due while one is under way.
  subscriptions: ({ props, queries }) =>
    queries.messages.waiting
      ? []
      : Option.match(
          ChatPresentationPolicy.findNextRead(ChatPresentationPolicy.build(queries.messages)),
          {
            onNone: () => [],
            onSome: (wait) => [readAgain(props.chatId, Duration.toMillis(wait))],
          },
        ),
  update: {
    ChangedMessages: ($) =>
      $.set({
        news: ChatNewsPolicy.build($.model.news, ChatPresentationPolicy.build($.queries.messages)),
      }),
  },
  view: (h, { news }) => {
    const presentation = ChatPresentationPolicy.build(h.queries.messages)
    const Notice = h.div.class(
      'self-center',
      Arr.isReadonlyArrayEmpty(presentation.messages) && 'my-auto',
    )

    return PageFrame(h, {
      content: [
        h.div.class('flex grow flex-col gap-6 pt-3 pb-6 md:pt-6').children(
          ChatNewsLine(h, news),
          Option.match(presentation.nextCursor, {
            onNone: () => false as const,
            onSome: (from) =>
              OlderMessages(h, {
                fallback: () =>
                  Notice.children(InlineAlert(h, `${ChatText.olderUnavailable} Reload the page.`)),
                key: from,
                props: {
                  chatId: h.props.chatId,
                  from,
                  takesRead: ChatPresentationPolicy.isOpenToRead(presentation),
                },
              }),
          }),
          MessageList(h, { label: 'Newest messages' })
            .class('gap-6')
            .children(Arr.map(presentation.messages, (message) => ChatMessage(h, message))),
          ChatPresentation.match(presentation, {
            Loading: () => Notice.children(Spinner(h, ChatText.loading)),
            NotFound: () =>
              Notice.class('flex flex-col items-center gap-2').children(
                InlineAlert(h, ChatText.notFound),
                h.a
                  .attr('href', PagesRoute.Home.href())
                  .class('underline')
                  .children('Start a new chat'),
              ),
            Ready: () => false as const,
            Replying: () => h.p.class('text-muted-foreground').children(ChatText.thinking),
            Unavailable: () => Notice.children(InlineAlert(h, ChatText.unavailable)),
            UserUnknown: () => false as const,
          }),
        ),
      ],
      foot: ChatPresentationPolicy.hasForm(presentation)
        ? [
            h.div.class('flex flex-col gap-2').children(
              AskForm(h, {
                fallback: () => AskFormBroken(h),
                props: {
                  chatId: Option.some(h.props.chatId),
                  takesAsk: ChatPresentationPolicy.isOpenToAsk(presentation),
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
