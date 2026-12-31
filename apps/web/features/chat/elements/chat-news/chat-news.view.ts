import type { Html } from 'effect/ui/html'

import { type ChatNews, ChatText } from '@app-template/ui/chat'

/** What changed in the chat, said to who does not see its messages grow. */
export const ChatNewsLine = <M>(h: Html.H<M>, news: ChatNews) =>
  h.p.attr('role', 'status').class('sr-only').children(ChatText.buildNews(news))
