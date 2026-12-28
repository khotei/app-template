import { Effect, Schema } from 'effect'

import type { ChatScreen } from '#chat/logic/chat-screen.logic'

/** What came to a chat while it was open, which an interface tells a user who does not look. */
export const ChatNews = Schema.Literals(['none', 'replying', 'replied', 'replyFailed'])
export type ChatNews = typeof ChatNews.Type

export class ChatNewsPolicy {
  /** `news` once the chat shows `screen`: a reply that was there as it opened is none. */
  static readonly build = (news: ChatNews, screen: ChatScreen): ChatNews =>
    Effect.runSync(Effect.die(['todo', news, screen]))
}
