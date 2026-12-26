import { Effect } from 'effect'

import { ChatPolicy } from '#chat/domain/chat/chat-policy'
import type { Chat } from '#chat/domain/chat/chat.model'
import { MessageFactory } from '#chat/domain/message/message-factory'
import type { UserMessage } from '#chat/domain/message/message.model'
import { RunFactory } from '#chat/domain/run/run-factory'
import type { QueuedRun, RunActiveError } from '#chat/domain/run/run.model'

/** What a user's message is made of: its text, and the generated fields of it and its Run. */
export interface UserMessageParts {
  readonly generated: {
    readonly message: Pick<UserMessage, 'createdAt' | 'id'>
    readonly run: Pick<QueuedRun, 'createdAt' | 'id' | 'updatedAt'>
  }
  readonly text: string
}

/** A user's message let into its chat by the chat's own rule, not by the user's limits. */
export class MessageAdmission {
  /** The user's message in `chat` with its queued Run; `RunActiveError` while one is active. */
  static readonly createUserMessage = (
    chat: Pick<Chat, 'id' | 'run' | 'userId'>,
    { generated, text }: UserMessageParts,
  ): Effect.Effect<UserMessage<QueuedRun>, RunActiveError> =>
    ChatPolicy.ensureNoActiveRun(chat).pipe(
      Effect.map(() => {
        const { createdAt, id } = generated.message
        const queued = RunFactory.createFirstRun(
          { chatId: chat.id, id, userId: chat.userId },
          generated.run,
        )
        return MessageFactory.createUserMessage(queued, { createdAt, text })
      }),
    )
}
