import { Cause, Data, Result } from 'effect'

import { RunFactory } from '#chat/domain/run/run-factory'
import { RunPolicy } from '#chat/domain/run/run-policy'
import {
  ActiveRun,
  type FailedRun,
  type QueuedRun,
  type Run,
  type RunNotFoundError,
  RunStartedError,
  type StartedRun,
} from '#chat/domain/run/run.model'

/**
 * What a reply makes of the active Run it found: a queued Run starts; a started one was left by a
 * worker that stopped, so it fails as read, the move its write stores.
 */
export type RunStartOutcome = Data.TaggedEnum<{
  Abandoned: { readonly error: RunStartedError; readonly from: StartedRun; readonly to: FailedRun }
  Started: { readonly from: QueuedRun }
}>
export const RunStartOutcome = Data.taggedEnum<RunStartOutcome>()

/**
 * A worker's start from its user message's newest Run: a queued one starts, a started one fails as
 * a dead worker left it, and one no longer active is no Run to start.
 */
export class RunStart {
  /** What a reply makes of its user message's newest Run; one no longer active is none. */
  static readonly decide = (newestRun: Run): Result.Result<RunStartOutcome, RunNotFoundError> =>
    Result.map(RunPolicy.ensureActive(newestRun), (active) =>
      ActiveRun.match(active, {
        queued: (queued) => RunStartOutcome.Started({ from: queued }),
        started: (started) => {
          const error = new RunStartedError({ id: started.id })
          return RunStartOutcome.Abandoned({
            error,
            from: started,
            to: RunFactory.fail(started, Cause.fail(error)),
          })
        },
      }),
    )
}
