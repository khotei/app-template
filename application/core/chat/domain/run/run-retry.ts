import { Effect, Option } from 'effect'

import type { Chat } from '#chat/domain/chat/chat.model'
import { RunFactory } from '#chat/domain/run/run-factory'
import { RunPolicy } from '#chat/domain/run/run-policy'
import { type QueuedRun, RunNotRetryableError } from '#chat/domain/run/run.model'

/** A failed Run's message given another Run. */
export class RunRetry {
  /**
   * The next Run of the message the newest Run left with no reply; `RunNotRetryableError` where
   * the chat has no Run or its newest is not retryable.
   */
  static readonly createQueuedRun = (
    chat: Pick<Chat, 'run'>,
    generated: Pick<QueuedRun, 'createdAt' | 'id' | 'updatedAt'>,
  ): Effect.Effect<QueuedRun, RunNotRetryableError> =>
    Effect.fromOption(
      Option.filter(chat.run, (run) => RunPolicy.isRetryable(run)),
      () => new RunNotRetryableError(),
    ).pipe(Effect.map((failed) => RunFactory.createRetryRun(failed, generated)))
}
