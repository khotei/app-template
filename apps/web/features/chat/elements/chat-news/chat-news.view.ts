import type { Html } from 'effect/ui/html'

import { ChatText } from '@app-template/ui/headless/chat'

import type { ChatNews } from '#features/chat/elements/chat-news/chat-news.logic'

const newsTexts = {
  none: '',
  replied: ChatText.replied,
  replyFailed: ChatText.replyFailed,
  replying: ChatText.replying,
} as const satisfies Record<ChatNews, string>

/** What changed in the chat, said to who does not see its messages grow. */
export const ChatNewsLine = <M>(h: Html.H<M>, news: ChatNews) =>
  h.p.attr('role', 'status').class('sr-only').children(newsTexts[news])
