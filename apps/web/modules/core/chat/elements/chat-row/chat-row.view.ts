import { Match, Option } from 'effect'
import type { Html } from 'effect/ui/html'

import { ChatListText, type ChatRowReply } from '@app-template/ui/chat'
import { RowLink, StatusDot } from '@app-template/ui/web-kit'

/** A chat in a list, its title on one line: the link to it, `current` where that chat is open. */
export const ChatRow = <M>(
  h: Html.H<M>,
  {
    current,
    href,
    reply,
    title,
  }: {
    readonly current: boolean
    readonly href: string
    readonly reply: ChatRowReply
    readonly title: string
  },
) => {
  const label = Option.some(ChatListText.buildReply(reply))

  return RowLink(h, href)
    .attrs({ 'aria-current': current ? 'page' : undefined, title })
    .class('text-muted-foreground')
    .children(
      Match.value(reply).pipe(
        Match.when('failed', () => StatusDot(h, { label, tone: 'danger' })),
        Match.when('none', () => false as const),
        Match.when('replying', () => StatusDot(h, { label, tone: 'accent' })),
        Match.exhaustive,
      ),
      h.span.class('min-w-0 truncate').children(title),
    )
}
