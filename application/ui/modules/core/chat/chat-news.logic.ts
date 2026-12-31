import { Array as Arr, Option, Schema } from 'effect'

import type { RunStatus } from '@app-template/domain/chat'

import { ChatScreen } from '#chat/chat-screen.logic'
import { UiMessage } from '#chat/domain/message/message.model'

/** What came to a chat while it was open, which an interface tells a user who does not look. */
export const ChatNews = Schema.Literals(['none', 'replying', 'replied', 'replyFailed'])
export type ChatNews = typeof ChatNews.Type

const isReplyAwaited = {
  none: false,
  replied: false,
  replyFailed: false,
  replying: true,
} as const satisfies Record<ChatNews, boolean>

/** What a question with no message after it tells of its reply. */
const questionNews = {
  cancelled: 'none',
  completed: 'replied',
  failed: 'replyFailed',
  queued: 'replying',
  started: 'replying',
} as const satisfies Record<RunStatus, ChatNews>

const buildLastNews = (messages: ReadonlyArray<UiMessage>): ChatNews =>
  Option.match(Arr.last(messages), {
    onNone: () => 'none' as const,
    onSome: (message) =>
      UiMessage.match(message, {
        assistant: () => 'replied' as const,
        user: ({ run }) => questionNews[run.status],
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
