import { type Html, MarkdownParser } from 'effect/ui/html'

import type { RunStatus } from '@app-template/domain/chat'
import { UiMessage } from '@app-template/ui/chat'
import { ChatText } from '@app-template/ui/headless/chat'
import {
  Card,
  CopyIconButton,
  MessageItem,
  MessageText,
  Prose,
  Reveal,
  RevealOwner,
} from '@app-template/ui/web-kit'

const isReplyFailed = {
  cancelled: false,
  completed: false,
  failed: true,
  queued: false,
  started: false,
} as const satisfies Record<RunStatus, boolean>

const ReplyFailed = <M>(h: Html.H<M>) =>
  h.p.class('text-label text-danger').children(`${ChatText.replyFailed} Ask again.`)

/** A reply, drawn from its Markdown, which its button copies as the language model wrote it. */
const Reply = <M>(h: Html.H<M>, id: UiMessage['id'], text: string) =>
  h.article.attr('aria-label', 'Reply').children(
    RevealOwner(h)
      .class('flex flex-col gap-2')
      .children(
        Prose(h, MarkdownParser.parseMarkdownLenient(text, { islands: {} }).document, {
          key: id,
        }),
        Reveal(h)
          .class('self-start')
          .children(CopyIconButton(h, { key: id, props: { label: 'Copy the reply', text } })),
      ),
  )

/** A message of the chat: a question on its card, with the reply that failed under it, or a reply. */
export const ChatMessage = <M>(h: Html.H<M>, message: UiMessage) =>
  MessageItem(h)
    .key(message.id)
    .class('gap-2')
    .children(
      UiMessage.match(message, {
        // Parsed once a text: the chat is drawn again at every read while a reply is awaited.
        assistant: ({ id, text }) => [h.lazy(Reply, id, text)],
        user: ({ run, text }) => [
          Card(h).class('max-w-4/5 self-end').children(MessageText(h, text)),
          isReplyFailed[run.status] && ReplyFailed(h),
        ],
      }),
    )
