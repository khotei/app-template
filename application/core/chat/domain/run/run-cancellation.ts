import { Effect } from 'effect'

import { RunFactory } from '#chat/domain/run/run-factory'
import { RunPolicy } from '#chat/domain/run/run-policy'
import { type CancelledRun, type Run, RunFinishedError } from '#chat/domain/run/run.model'

/** The moment a user gives up on an answer. */
export class RunCancellation {
  /** The active `run` cancelled; one that has ended is refused, `RunFinishedError`. */
  static readonly cancelRun = (run: Run): Effect.Effect<CancelledRun, RunFinishedError> =>
    RunPolicy.isActive(run)
      ? Effect.succeed(RunFactory.moveToCancelled(run))
      : Effect.fail(new RunFinishedError({ id: run.id }))
}
