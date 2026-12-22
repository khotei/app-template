import type { Result } from 'effect'

import type { Chat } from '#chat/domain/chat/chat.model'
import type { UserMessage } from '#chat/domain/message/message.model'
import type { QueuedRunInput } from '#chat/domain/run/run-factory'
import type { RunActiveError } from '#chat/domain/run/run.model'

/** A user's ask in a chat. */
export class MessageAsk {
  /** The first Run of the user's new message, in a chat with no active Run. */
  static readonly decide = (
    chat: Pick<Chat, 'run'>,
    message: Pick<UserMessage, 'chatId' | 'id' | 'userId'>,
  ): Result.Result<QueuedRunInput, RunActiveError> => {
    throw new Error('todo', { cause: [chat, message] })
  }
}
