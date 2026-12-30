import type { Html } from 'effect/ui/html'

import { type ChatNews, ChatText } from '@app-template/ui/headless/chat'

const newsTexts = {
  none: '',
  replied: ChatText.replied,
  replyFailed: ChatText.replyFailed,
  replying: ChatText.replying,
} as const satisfies Record<ChatNews, string>

/** What changed in the chat, said to who does not see its messages grow. */
export const ChatNewsLine = <M>(h: Html.H<M>, news: ChatNews) =>
  h.p.attr('role', 'status').class('sr-only').children(newsTexts[news])
