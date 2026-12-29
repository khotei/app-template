import { Array as Arr, Match } from 'effect'
import type { Html } from 'effect/ui/html'

import { Card } from '@app-template/ui-packages/web-kit/card.view'
import { ChatText, type Message, type RunStatus } from '@app-template/ui/chat/domain'
import type { ChatNews } from '@app-template/ui/chat/logic'

const newsTexts = {
  none: '',
  replied: ChatText.replied,
  replyFailed: ChatText.replyFailed,
  replying: ChatText.replying,
} as const satisfies Record<ChatNews, string>

const isReplyFailed = {
  completed: false,
  failed: true,
  queued: false,
  started: false,
} as const satisfies Record<RunStatus, boolean>

const ReplyFailed = <M>(h: Html.H<M>) =>
  h.p.class('text-label text-danger').children(`${ChatText.replyFailed} Ask again.`)

const Text = <M>(h: Html.H<M>, text: string) =>
  h.p.class('wrap-anywhere whitespace-pre-wrap').children(text)

const MessageItem = <M>(h: Html.H<M>, message: Message) =>
  h.li
    .key(message.id)
    .class('flex flex-col gap-2')
    .children(
      Match.valueTags(message, {
        AssistantMessage: ({ text }) => [
          h.article.attr('aria-label', 'Reply').children(Text(h, text)),
        ],
        UserMessage: ({ runStatus, text }) => [
          Card(h).class('max-w-4/5 self-end').children(Text(h, text)),
          isReplyFailed[runStatus] && ReplyFailed(h),
        ],
      }),
    )

/** The messages of a chat; `news` is said to who does not see the list grow. */
export const Messages = <M>(
  h: Html.H<M>,
  { messages, news }: { readonly messages: ReadonlyArray<Message>; readonly news: ChatNews },
) => [
  h.p.attr('role', 'status').class('sr-only').children(newsTexts[news]),
  h.ol
    .attr('role', 'list')
    .class('flex flex-col gap-6 empty:hidden')
    .children(Arr.map(messages, (message) => MessageItem(h, message))),
]
