import { Result } from 'effect'

import { ChatPolicy } from '#chat/domain/chat/chat-policy'
import type { Chat } from '#chat/domain/chat/chat.model'
import { MessageFactory, type UserMessageParts } from '#chat/domain/message/message-factory'
import type { AskedMessage } from '#chat/domain/message/message.model'
import type { RunActiveError } from '#chat/domain/run/run.model'

/** A user's message let into its chat by the chat's own rule, not by the user's limits. */
export class MessageAdmission {
  /** The user's message in `chat` with its queued Run; `RunActiveError` while one is active. */
  static readonly createUserMessage = (
    chat: Pick<Chat, 'id' | 'run' | 'userId'>,
    parts: UserMessageParts,
  ): Result.Result<AskedMessage, RunActiveError> =>
    ChatPolicy.ensureNoActiveRun(chat).pipe(
      Result.map(() => MessageFactory.createUserMessage(chat, parts)),
    )
}
