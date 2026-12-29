import { type DateTime, Effect, Option } from 'effect'

import type { Chat } from '#chat/domain/chat/chat.model'
import { RunFactory } from '#chat/domain/run/run-factory'
import { RunPolicy } from '#chat/domain/run/run-policy'
import { RunReading } from '#chat/domain/run/run-reading'
import { type QueuedRun, RunNotRetryableError } from '#chat/domain/run/run.model'

/** A failed Run's message given another Run. */
export class RunRetry {
  /**
   * The next Run of the message the newest Run failed to answer; `RunNotRetryableError` where
   * the chat has no Run or its newest, an overdue one failed at `now`, is not retryable.
   */
  static readonly buildQueuedRun = (
    chat: Pick<Chat, 'run'>,
    now: DateTime.Utc,
  ): Effect.Effect<QueuedRun, RunNotRetryableError> =>
    Effect.fromOption(
      Option.map(chat.run, (newest) => RunReading.buildRun(newest, now)).pipe(
        Option.filter((run) => RunPolicy.isRetryable(run)),
      ),
      () => new RunNotRetryableError(),
    ).pipe(Effect.flatMap((failed) => RunFactory.buildRetryRun(failed, now)))
}
