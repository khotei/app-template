import { Array as Arr, Option } from 'effect'
import { Component } from 'effect/ui'
import { Html } from 'effect/ui/html'

import { AskText, ChatText } from '@app-template/ui/chat/domain'
import { ChatLogic, ChatScreen, ChatScreenPolicy, ListMessages } from '@app-template/ui/chat/logic'
import { InlineAlert } from '@app-template/web/kit/card.view'
import { PageFrame } from '@app-template/web/kit/page-frame.view'

import { AskForm } from '#chat/ask-form.component'
import { Messages } from '#chat/messages.view'

/**
 * An open chat: its messages, what stands under them in the state it is in, and the form that asks
 * on, which a chat that was never there has none of.
 */
export const ChatNoDeps = Html.component(ChatLogic).make({
  view: (h, { news }) => {
    const screen = ChatScreenPolicy.build(h.queries.messages)
    const hasForm = ChatScreenPolicy.hasForm(screen)
    // Under the messages, or in the middle of a chat that shows none.
    const Slot = h.div.class('self-center', Arr.isReadonlyArrayEmpty(screen.messages) && 'my-auto')

    return PageFrame(h, {
      content: [
        h.div.class('flex grow flex-col gap-6 py-6').children(
          ...Messages(h, { messages: screen.messages, news }),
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
      foot: [
        hasForm &&
          AskForm(h, {
            fallback: () => InlineAlert(h, `${AskText.broken} Reload the page.`),
            props: {
              chatId: Option.some(h.props.chatId),
              takesAsk: ChatScreenPolicy.takesAsk(screen),
            },
          }),
      ],
      opensAt: 'end',
    })
  },
})

export const Chat = Component.provide(ChatNoDeps, ListMessages.layer, { server: false })
