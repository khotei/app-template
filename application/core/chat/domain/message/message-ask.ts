import { Result } from 'effect'

import { ChatPolicy } from '#chat/domain/chat/chat-policy'
import type { Chat } from '#chat/domain/chat/chat.model'
import { MessageFactory, type UserMessageFields } from '#chat/domain/message/message-factory'
import type { RunActiveError } from '#chat/domain/run/run.model'

/** A user's ask in a chat. */
export class MessageAsk {
  /** The user's new message `text`, in a chat with no active Run. */
  static readonly decide = (
    chat: Pick<Chat, 'id' | 'run' | 'userId'>,
    text: string,
  ): Result.Result<UserMessageFields, RunActiveError> =>
    Result.map(ChatPolicy.ensureNoActiveRun(chat.run), () => MessageFactory.ask(chat, text))
}
