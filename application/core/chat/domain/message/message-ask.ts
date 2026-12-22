import { Result } from 'effect'

import { ChatPolicy } from '#chat/domain/chat/chat-policy'
import type { Chat } from '#chat/domain/chat/chat.model'
import type { UserMessage } from '#chat/domain/message/message.model'
import { type QueuedRunInput, RunFactory } from '#chat/domain/run/run-factory'
import type { RunActiveError } from '#chat/domain/run/run.model'

/** A user's ask in a chat. */
export class MessageAsk {
  /** The first Run of the user's new message, in a chat with no active Run. */
  static readonly decide = (
    chat: Pick<Chat, 'run'>,
    message: Pick<UserMessage, 'chatId' | 'id' | 'userId'>,
  ): Result.Result<QueuedRunInput, RunActiveError> =>
    Result.map(ChatPolicy.ensureNoActiveRun(chat.run), () => RunFactory.queue(message))
}
