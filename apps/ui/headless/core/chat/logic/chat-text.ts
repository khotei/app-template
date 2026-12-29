/** What a user reads of an open chat, beside its messages. */
export class ChatText {
  static readonly loading = 'Loading…'

  static readonly notFound = 'Chat not found.'

  static readonly unavailable = 'The messages could not be read. Checking again.'

  /** What stands where the chat would when a bug broke it. */
  static readonly broken = 'The chat broke.'

  /** What stands where the reply will. */
  static readonly thinking = 'Thinking'

  /** What stands where the reply would. */
  static readonly replyFailed = 'Reply failed.'

  /** What a user who does not look at the chat is told of a reply. */
  static readonly replying = 'The assistant is replying'
  static readonly replied = 'Reply received'
}
