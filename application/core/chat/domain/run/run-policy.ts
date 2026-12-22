import type { Option, Result } from 'effect'

import type { FailedRun, Run, RunNotRetryableError } from '#chat/domain/run/run.model'

/** The checks a Run passes before a move; each refuses or hands its narrowed Run back. */
export class RunPolicy {
  /**
   * A retry takes the chat's newest Run when it failed: only the newest user message ever gets a
   * Run, so the retry answers the chat's last user message.
   */
  static readonly ensureRetryable = (
    newestRun: Option.Option<Run>,
  ): Result.Result<FailedRun, RunNotRetryableError> => {
    throw new Error('todo', { cause: [newestRun] })
  }
}
