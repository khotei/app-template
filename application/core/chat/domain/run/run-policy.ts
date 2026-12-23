import { Option, Result } from 'effect'

import {
  type ActiveRun,
  type FailedRun,
  Run,
  RunNotFoundError,
  RunNotRetryableError,
} from '#chat/domain/run/run.model'

/** The checks a Run passes before a move; each refuses or hands its narrowed Run back. */
export class RunPolicy {
  /**
   * A retry takes the chat's newest Run when it failed: only the newest user message ever gets a
   * Run, so the retry answers the chat's last user message.
   */
  static readonly ensureRetryable = (
    newestRun: Option.Option<Run>,
  ): Result.Result<FailedRun, RunNotRetryableError> =>
    Option.match(newestRun, {
      onNone: () => Result.fail(new RunNotRetryableError()),
      onSome: (run) =>
        Run.match(run, {
          completed: () => Result.fail(new RunNotRetryableError()),
          failed: (failed) => Result.succeed(failed),
          queued: () => Result.fail(new RunNotRetryableError()),
          started: () => Result.fail(new RunNotRetryableError()),
        }),
    })

  /** A reply takes its user message's newest Run while it is active; any other is no active Run. */
  static readonly ensureActive = (newestRun: Run): Result.Result<ActiveRun, RunNotFoundError> =>
    Run.match(newestRun, {
      completed: ({ userMessageId }) =>
        Result.fail(new RunNotFoundError({ where: { userMessageId } })),
      failed: ({ userMessageId }) =>
        Result.fail(new RunNotFoundError({ where: { userMessageId } })),
      queued: (queued) => Result.succeed(queued),
      started: (started) => Result.succeed(started),
    })
}
