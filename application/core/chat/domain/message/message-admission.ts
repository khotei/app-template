import { type DateTime, Effect, Option } from 'effect'

import { ChatPolicy } from '#chat/domain/chat/chat-policy'
import type { Chat } from '#chat/domain/chat/chat.model'
import { MessageFactory } from '#chat/domain/message/message-factory'
import type { UserMessage } from '#chat/domain/message/message.model'
import { RunFactory } from '#chat/domain/run/run-factory'
import { RunReading } from '#chat/domain/run/run-reading'
import type { QueuedRun, RunActiveError } from '#chat/domain/run/run.model'

/** A user's message let into its chat by the chat's own rule, not by the user's limits. */
export class MessageAdmission {
  /**
   * The user's new message in `chat` with its queued Run, both dated after the chat's newest Run;
   * `RunActiveError` while one is active and not overdue at `now`.
   */
  static readonly buildUserMessage = Effect.fnUntraced(function* (
    chat: Pick<Chat, 'id' | 'run' | 'userId'>,
    { now, text }: { readonly now: DateTime.Utc; readonly text: string },
  ): Effect.fn.Return<UserMessage<QueuedRun>, RunActiveError> {
    const run = Option.map(chat.run, (newest) => RunReading.buildRun(newest, now))
    yield* ChatPolicy.ensureNoActiveRun({ run })

    const queued = yield* Option.match(run, {
      onNone: () => RunFactory.buildQueuedRun({ chatId: chat.id, userId: chat.userId }),
      onSome: (newest) => RunFactory.buildNextRun(newest, { now }),
    })
    return yield* MessageFactory.buildUserMessage(queued, { createdAt: queued.createdAt, text })
  })
}
