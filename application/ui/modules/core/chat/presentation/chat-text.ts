import type { ChatNews } from '#chat/presentation/chat-news.logic'

const replyFailed = 'Reply failed'

const news = {
  none: '',
  replied: 'Reply received',
  replyFailed,
  replying: 'The assistant is replying',
} as const satisfies Record<ChatNews, string>

/** What a user reads of a chat, one still to be made too, beside its messages. */
export class ChatText {
  static readonly loading = 'Loading…'

  static readonly notFound = 'Chat not found.'

  static readonly unavailable = 'The messages could not be read. Checking again.'

  /** What stands over the messages where the ones before them would. */
  static readonly olderUnavailable = 'Older messages could not be read.'

  /** What stands where the chat would when a bug broke it. */
  static readonly broken = 'The chat broke.'

  /** What stands where the reply will. */
  static readonly thinking = 'Thinking'

  /** What stands where the reply would. */
  static readonly replyFailed = replyFailed

  /** What stands under the form a user asks with. */
  static readonly fallible = 'The assistant can be wrong.'

  /** What a user who does not look at the chat is told of what came to it. */
  static readonly buildNews = (came: ChatNews): string => news[came]
}
