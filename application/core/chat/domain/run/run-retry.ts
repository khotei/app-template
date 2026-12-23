import { Result } from 'effect'

import type { Chat } from '#chat/domain/chat/chat.model'
import { type QueuedRunFields, RunFactory } from '#chat/domain/run/run-factory'
import { RunPolicy } from '#chat/domain/run/run-policy'
import type { RunNotRetryableError } from '#chat/domain/run/run.model'

/** A user's retry of a chat. */
export class RunRetry {
  /** The new Run of a chat whose newest Run failed. */
  static readonly decide = (
    chat: Pick<Chat, 'run'>,
  ): Result.Result<QueuedRunFields, RunNotRetryableError> =>
    Result.map(RunPolicy.ensureRetryable(chat.run), (failed) => RunFactory.retry(failed))
}
