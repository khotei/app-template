import type { Result } from 'effect'

import type { Chat } from '#chat/domain/chat/chat.model'
import type { QueuedRunInput } from '#chat/domain/run/run-factory'
import type { RunNotRetryableError } from '#chat/domain/run/run.model'

/** A user's retry of a chat. */
export class RunRetry {
  /** The new Run of a chat whose newest Run failed. */
  static readonly decide = (
    chat: Pick<Chat, 'run'>,
  ): Result.Result<QueuedRunInput, RunNotRetryableError> => {
    throw new Error('todo', { cause: [chat] })
  }
}
