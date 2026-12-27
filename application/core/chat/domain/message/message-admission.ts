import { Effect } from 'effect'

import { ChatPolicy } from '#chat/domain/chat/chat-policy'
import type { Chat } from '#chat/domain/chat/chat.model'
import { MessageFactory } from '#chat/domain/message/message-factory'
import type { UserMessage } from '#chat/domain/message/message.model'
import { RunFactory } from '#chat/domain/run/run-factory'
import type { QueuedRun, RunActiveError } from '#chat/domain/run/run.model'

/** A user's message let into its chat by the chat's own rule, not by the user's limits. */
export class MessageAdmission {
  /** The user's new message in `chat` with its queued Run; `RunActiveError` while one is active. */
  static readonly buildUserMessage = Effect.fnUntraced(function* (
    chat: Pick<Chat, 'id' | 'run' | 'userId'>,
    text: string,
  ): Effect.fn.Return<UserMessage<QueuedRun>, RunActiveError> {
    yield* ChatPolicy.ensureNoActiveRun(chat)

    const run = yield* RunFactory.buildQueuedRun({ chatId: chat.id, userId: chat.userId })
    return yield* MessageFactory.buildUserMessage(run, { text })
  })
}
