import { Array as Arr, Match, Option, Schema } from 'effect'

import type { Message } from '#chat/domain/message/message.model'
import { ChatScreen } from '#chat/logic/chat-screen.logic'

/** What came to a chat while it was open, which an interface tells a user who does not look. */
export const ChatNews = Schema.Literals(['none', 'replying', 'replied', 'replyFailed'])
export type ChatNews = typeof ChatNews.Type

const isReplyAwaited = {
  none: false,
  replied: false,
  replyFailed: false,
  replying: true,
} as const satisfies Record<ChatNews, boolean>

const buildLastNews = (messages: ReadonlyArray<Message>): ChatNews =>
  Option.match(Arr.last(messages), {
    onNone: () => 'none' as const,
    onSome: (message) =>
      Match.valueTags(message, {
        AssistantMessage: () => 'replied' as const,
        UserMessage: () => 'replyFailed' as const,
      }),
  })

export class ChatNewsPolicy {
  /** `news` once the chat shows `screen`: a reply that was there as it opened is none. */
  static readonly build = (news: ChatNews, screen: ChatScreen): ChatNews =>
    ChatScreen.match(screen, {
      Loading: () => news,
      NotFound: () => news,
      Ready: ({ messages }) => (isReplyAwaited[news] ? buildLastNews(messages) : news),
      Replying: () => 'replying' as const,
      Unavailable: () => news,
      UserUnknown: () => news,
    })
}
