import { Cause, Effect, Option } from 'effect'

import { RunFactory } from '#chat/domain/run/run-factory'
import { RunPolicy } from '#chat/domain/run/run-policy'
import {
  ActiveRun,
  type FailedRun,
  type Run,
  RunNotFoundError,
  RunStartedError,
  type StartedRun,
} from '#chat/domain/run/run.model'

/** What a Run becomes at its pickup: started, or failed as abandoned. */
export type RunPickupOutcome = FailedRun | StartedRun

/** The moment a worker takes the newest Run of a user's message to answer it. */
export class RunPickup {
  /**
   * A queued `run` started; one found already started abandoned: failed, with the text of
   * `RunStartedError`, as no one can tell a dead worker's Run from a live one's. A completed or
   * failed Run is refused, `RunNotFoundError`.
   */
  static readonly startOrAbandonRun = (
    run: Run,
  ): Effect.Effect<RunPickupOutcome, RunNotFoundError> =>
    Effect.fromOption(
      Option.liftPredicate(run, (picked) => RunPolicy.isActive(picked)),
      () => new RunNotFoundError({ where: { userMessageId: run.userMessageId } }),
    ).pipe(
      Effect.map((active) =>
        ActiveRun.match(active, {
          queued: (queued) => RunFactory.moveToStarted(queued),
          started: (started) =>
            RunFactory.moveToFailed(started, Cause.fail(new RunStartedError({ id: started.id }))),
        }),
      ),
    )
}
