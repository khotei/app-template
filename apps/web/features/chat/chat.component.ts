import { Array as Arr, Option } from 'effect'
import { Component } from 'effect/ui'
import { Html } from 'effect/ui/html'

import {
  ChatLogic,
  ChatScreen,
  ChatScreenPolicy,
  ChatText,
  ListMessages,
} from '@app-template/ui/headless/chat'
import { MessageList, PageFrame } from '@app-template/ui/web-kit'

import { AskForm } from '#chat/elements/ask-form/ask-form.component'
import { AskFormBroken } from '#chat/elements/ask-form/ask-form.view'
import { AssistantNote } from '#chat/elements/assistant-note/assistant-note.view'
import { ChatMessage } from '#chat/elements/chat-message/chat-message.view'
import { ChatNewsLine } from '#chat/elements/chat-news/chat-news.view'

/**
 * An open chat: its messages, what stands under them in the state it is in, and the form that asks
 * on, which a chat that was never there has none of.
 */
export const ChatNoDeps = Html.component(ChatLogic).make({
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
