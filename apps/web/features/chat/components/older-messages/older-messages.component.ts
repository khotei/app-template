import { Array as Arr, Schema } from 'effect'
import { Component, UiSchema } from 'effect/ui'
import { Html, HtmlCommand } from 'effect/ui/html'

import { ChatId, MessageId } from '@app-template/domain/chat'
import {
  ChatText,
  ListOlderMessages,
  OlderMessagesPresentation,
  OlderMessagesPresentationPolicy,
} from '@app-template/ui/chat'
import { InlineAlert, LoadMore } from '@app-template/ui/web-kit'

import { MessageList } from '#chat'
import { ChatMessage } from '#features/chat/elements/chat-message/chat-message.view'

const OlderMessagesMessage = UiSchema.TaggedEnum({ ClickedReadOlder: {}, ReachedOlder: {} })

const olderName = 'Older messages'

const edgeRef = Html.ref('OlderMessages.edge', 'div')
export const oldestRef = Html.ref('OlderMessages.oldest', 'li')

const focusEdge = HtmlCommand.focus(edgeRef, () => Component.noop, { preventScroll: true })
const focusOldest = HtmlCommand.focus(oldestRef, () => Component.noop, { preventScroll: true })

/**
 * A chat's messages before those it opened with, read page by page as their reader comes near the
 * oldest one shown, the first page too. They stay on the screen where the chat can be read no more.
 */
export const OlderMessagesNoDeps = Html.component({
  message: OlderMessagesMessage,
  model: Schema.Struct({ reached: Schema.Boolean }),
  name: 'OlderMessages',
  props: Schema.Struct({
    chatId: ChatId,
    /** The newest of the older messages. */
    from: MessageId,
    /** Whether the chat can be read on. */
    takesRead: Schema.Boolean,
  }),
  queries: {
    older: {
      args: ({ model, props: { chatId, from } }) => (model.reached ? { chatId, from } : undefined),
      query: ListOlderMessages,
    },
  },
  restore: false,
}).make({
  init: () => ({ reached: false }),
  update: {
    // The button goes as its work starts, and the focus with it to what the next page comes over.
    ClickedReadOlder: ($) => {
      const { messages } = OlderMessagesPresentationPolicy.build($.queries.older)

      return $.loadMore('older').run(Arr.isReadonlyArrayEmpty(messages) ? focusEdge : focusOldest)
    },
    /*
     * Both at once: on a return to pages held from before nothing is loading, so the edge stays as it
     * is and would not speak again of the next one. With none held, this reads the first page alone.
     */
    ReachedOlder: ($) => $.evolve({ reached: true }).loadMore('older'),
  },
  view: (h) => {
    const presentation = OlderMessagesPresentationPolicy.build(h.queries.older)
    const { takesRead } = h.props
    const Edge = (state: 'end' | 'failed' | 'idle' | 'loading') =>
      h.div
        .ref(edgeRef)
        .attrs({ 'aria-label': olderName, role: 'group', tabindex: '-1' })
        // The pages come under it: held in its place by the browser, it would take the text away.
        .class('unanchored')
        .children(
          LoadMore(h, {
            onReach: OlderMessagesMessage.ReachedOlder(),
            onRetry: OlderMessagesMessage.ClickedReadOlder(),
            side: 'top',
            state: takesRead ? state : 'end',
            texts: {
              failed: ChatText.olderUnavailable,
              loading: ChatText.loading,
              retry: 'Try again',
            },
          }),
        )
    const Notice = (text: string) =>
      takesRead && h.div.class('self-center').children(InlineAlert(h, text))

    // No box around them: the browser would keep that box in its place, not the text being read.
    return h.div.class('contents').children(
      ...OlderMessagesPresentation.match(presentation, {
        Available: () => [Edge('idle')],
        Ended: () => [Edge('end')],
        Failed: () => [Edge('failed')],
        Invalid: () => [Edge('end'), Notice(ChatText.olderUnavailable)],
        Loading: () => [Edge('loading')],
        NotFound: () => [Edge('end'), Notice(ChatText.notFound)],
        UserUnknown: () => [Edge('end')],
      }),
      MessageList(h, { label: olderName })
        .class('gap-6')
        .children(
          Arr.map(presentation.messages, (message, index) => {
            const Message = ChatMessage(h, message).attr('tabindex', '-1')

            return index === 0 ? Message.ref(oldestRef) : Message
          }),
        ),
    )
  },
})

export const OlderMessages = Component.provide(OlderMessagesNoDeps, ListOlderMessages.layer, {
  server: false,
})
