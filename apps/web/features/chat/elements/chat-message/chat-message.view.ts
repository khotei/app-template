import type { Html } from 'effect/ui/html'

import type { RunStatus } from '@app-template/domain/chat'
import { UiMessage } from '@app-template/ui/chat'
import { ChatText } from '@app-template/ui/headless/chat'
import { Card, MessageItem, MessageText } from '@app-template/ui/web-kit'

const isReplyFailed = {
  cancelled: false,
  completed: false,
  failed: true,
  queued: false,
  started: false,
} as const satisfies Record<RunStatus, boolean>

const ReplyFailed = <M>(h: Html.H<M>) =>
  h.p.class('text-label text-danger').children(`${ChatText.replyFailed} Ask again.`)

/** A message of the chat: a question on its card, with the reply that failed under it, or a reply. */
export const ChatMessage = <M>(h: Html.H<M>, message: UiMessage) =>
  MessageItem(h)
    .key(message.id)
    .class('gap-2')
    .children(
      UiMessage.match(message, {
        assistant: ({ text }) => [
          h.article.attr('aria-label', 'Reply').children(MessageText(h, text)),
        ],
        user: ({ run, text }) => [
          Card(h).class('max-w-4/5 self-end').children(MessageText(h, text)),
          isReplyFailed[run.status] && ReplyFailed(h),
        ],
      }),
    )
