import { Array as Arr } from 'effect'
import type { Html } from 'effect/ui/html'

import type { RunStatus } from '@app-template/domain/chat'
import { type ChatNews, ChatText } from '@app-template/ui-headless/chat/logic'
import { Card } from '@app-template/ui-packages/web-kit/card.view'
import { UiMessage } from '@app-template/ui/chat/domain'

const newsTexts = {
  none: '',
  replied: ChatText.replied,
  replyFailed: ChatText.replyFailed,
  replying: ChatText.replying,
} as const satisfies Record<ChatNews, string>

const isReplyFailed = {
  cancelled: false,
  completed: false,
  failed: true,
  queued: false,
  started: false,
} as const satisfies Record<RunStatus, boolean>

const ReplyFailed = <M>(h: Html.H<M>) =>
  h.p.class('text-label text-danger').children(`${ChatText.replyFailed} Ask again.`)

const Text = <M>(h: Html.H<M>, text: string) =>
  h.p.class('wrap-anywhere whitespace-pre-wrap').children(text)

const MessageItem = <M>(h: Html.H<M>, message: UiMessage) =>
  h.li
    .key(message.id)
    .class('flex flex-col gap-2')
    .children(
      UiMessage.match(message, {
        assistant: ({ text }) => [h.article.attr('aria-label', 'Reply').children(Text(h, text))],
        user: ({ run, text }) => [
          Card(h).class('max-w-4/5 self-end').children(Text(h, text)),
          isReplyFailed[run.status] && ReplyFailed(h),
        ],
      }),
    )

/** The messages of a chat; `news` is said to who does not see the list grow. */
export const Messages = <M>(
  h: Html.H<M>,
  { messages, news }: { readonly messages: ReadonlyArray<UiMessage>; readonly news: ChatNews },
) => [
  h.p.attr('role', 'status').class('sr-only').children(newsTexts[news]),
  h.ol
    .attr('role', 'list')
    .class('flex flex-col gap-6 empty:hidden')
    .children(Arr.map(messages, (message) => MessageItem(h, message))),
]
