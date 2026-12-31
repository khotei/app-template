import { type Html, MarkdownParser } from 'effect/ui/html'

import { ChatText, type UiMessage } from '@app-template/ui/chat'
import {
  Card,
  CopyIconButton,
  Overline,
  Prose,
  Reveal,
  RevealOwner,
} from '@app-template/ui/web-kit'

/** Messages one under another. Its caller draws each and sets the space between them. */
export const MessageList = <M>(h: Html.H<M>, { label }: { readonly label: string }) =>
  h.ol.attrs({ 'aria-label': label, role: 'list' }).class('flex flex-col empty:hidden')

/** One message of a list, with all its caller puts under it: a note, a button, an error. */
export const MessageItem = <M>(h: Html.H<M>) => h.li.class('flex flex-col')

/** A text as it was typed, its line breaks kept. */
const MessageText = <M>(h: Html.H<M>, text: string) =>
  h.p.class('wrap-anywhere whitespace-pre-wrap').children(text)

/** What the user asked, on its card. */
export const Question = <M>(h: Html.H<M>, text: string) =>
  Card(h).class('rounded-lg px-4 py-3').children(MessageText(h, text))

/** A reply, drawn from its Markdown, which its button copies as the language model wrote it. */
export const Reply = <M>(h: Html.H<M>, id: UiMessage['id'], text: string) =>
  h.article.attr('aria-label', 'Reply').children(
    RevealOwner(h)
      .class('flex flex-col gap-2')
      .children(
        Prose(h, MarkdownParser.parseMarkdownLenient(text, { islands: {} }).document, {
          key: id,
        }),
        Reveal(h)
          // The button's own room hangs out, so that its icon stands under the text's edge.
          .class('-mb-3 -ml-3 self-start')
          .children(CopyIconButton(h, { key: id, props: { label: 'Copy the reply', text } })),
      ),
  )

/** What stands in a reply's place once it failed. */
export const ReplyFailed = <M>(h: Html.H<M>) =>
  Card(h)
    .class('flex flex-col gap-0.5 rounded-full px-6 py-3')
    .children(
      Overline(h, { tone: 'danger' })
        .class('flex items-center gap-2')
        .children(
          h.span
            .attr('aria-hidden', 'true')
            .class('size-1.5 shrink-0 rounded-full bg-danger shadow-danger-glow'),
          ChatText.replyFailed,
        ),
      h.p.class('text-label text-muted-foreground').children('Ask again.'),
    )
