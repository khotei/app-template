import { Result } from 'effect'

import { type ActiveRun, Run, RunNotFoundError } from '#chat/domain/run/run.model'

/** The checks a Run passes before a move; each refuses or hands its narrowed Run back. */
export class RunPolicy {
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
