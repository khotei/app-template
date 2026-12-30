import { Array as Arr } from 'effect'
import { type Html, MarkdownParser } from 'effect/ui/html'

import type { RunStatus } from '@app-template/domain/chat'
import { UiMessage } from '@app-template/ui/chat'
import { type ChatNews, ChatText } from '@app-template/ui/headless/chat'
import { Card, CopyIconButton, Prose, Reveal } from '@app-template/ui/web-kit'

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

/** What the user typed, as they typed it: no Markdown is read in it. */
const UserText = <M>(h: Html.H<M>, text: string) =>
  h.p.class('wrap-anywhere whitespace-pre-wrap').children(text)

/** A reply, drawn from its Markdown, which its button copies as the language model wrote it. */
const Reply = <M>(h: Html.H<M>, id: UiMessage['id'], text: string) =>
  h.article
    .attr('aria-label', 'Reply')
    .class('group/owner flex min-w-0 flex-col gap-2')
    .children(
      Prose(h, MarkdownParser.parseMarkdownLenient(text, { islands: {} }).document, { key: id }),
      Reveal(h)
        .class('self-start')
        .children(CopyIconButton(h, { key: id, props: { label: 'Copy the reply', text } })),
    )

const MessageItem = <M>(h: Html.H<M>, message: UiMessage) =>
  h.li
    .key(message.id)
    .class('flex flex-col gap-2')
    .children(
      UiMessage.match(message, {
        // Parsed once a text: the chat is drawn again at every read while a reply is awaited.
        assistant: ({ id, text }) => [h.lazy(Reply, id, text)],
        user: ({ run, text }) => [
          Card(h).class('max-w-4/5 self-end').children(UserText(h, text)),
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
