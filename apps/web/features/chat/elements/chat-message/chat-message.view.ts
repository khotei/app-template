import type { Html } from 'effect/ui/html'

import type { RunStatus } from '@app-template/domain/chat'
import { UiMessage } from '@app-template/ui/chat'
import { MessageItem } from '@app-template/ui/web-kit'

import { Question, Reply, ReplyFailed } from '#chat'

const isReplyFailed = {
  cancelled: false,
  completed: false,
  failed: true,
  queued: false,
  started: false,
} as const satisfies Record<RunStatus, boolean>

/** A message in its place in the chat: a question on the right, with the reply that failed under it, or a reply. */
export const ChatMessage = <M>(h: Html.H<M>, message: UiMessage) =>
  MessageItem(h)
    .key(message.id)
    .class('gap-2')
    .children(
      UiMessage.match(message, {
        // Parsed once a text: the chat is drawn again at every read while a reply is awaited.
        assistant: ({ id, text }) => [h.lazy(Reply, id, text)],
        user: ({ run, text }) => [
          Question(h, text).class('max-w-4/5 self-end'),
          isReplyFailed[run.status] && ReplyFailed(h).class('max-w-full self-start'),
        ],
      }),
    )
