import { Result } from 'effect'

import { ChatPolicy } from '#chat/domain/chat/chat-policy'
import type { Chat } from '#chat/domain/chat/chat.model'
import { MessageFactory, type MessageFields } from '#chat/domain/message/message-factory'
import { AskedMessage } from '#chat/domain/message/message.model'
import type { QueuedRun, RunActiveError } from '#chat/domain/run/run.model'

/** A user's ask in a chat. */
export class MessageAsk {
  /** The user's new message `text`, in a chat with no active Run. */
  static readonly decide = (
    chat: Pick<Chat, 'id' | 'run' | 'userId'>,
    text: string,
  ): Result.Result<MessageFields<'user'>, RunActiveError> =>
    Result.map(ChatPolicy.ensureNoActiveRun(chat.run), () => MessageFactory.ask(chat, text))

  /** The user's message `message`, with the Run `run` queued for it. */
  static readonly queue = (message: Omit<AskedMessage, 'run'>, run: QueuedRun): AskedMessage =>
    new AskedMessage({ ...message, run })
}
