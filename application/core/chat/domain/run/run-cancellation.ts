import { Effect, Option } from 'effect'

import { RunFactory } from '#chat/domain/run/run-factory'
import { RunPolicy } from '#chat/domain/run/run-policy'
import { type CancelledRun, type Run, RunFinishedError } from '#chat/domain/run/run.model'

/** The moment a user gives up on an answer. */
export class RunCancellation {
  /** The active `run` cancelled; one that has ended is refused, `RunFinishedError`. */
  static readonly cancelRun = (run: Run): Effect.Effect<CancelledRun, RunFinishedError> =>
    Effect.fromOption(
      Option.liftPredicate(run, (read) => RunPolicy.isActive(read)),
      () => new RunFinishedError({ id: run.id }),
    ).pipe(Effect.map((active) => RunFactory.moveToCancelled(active)))
}
