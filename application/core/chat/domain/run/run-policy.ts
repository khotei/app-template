import { Effect } from 'effect'

import { activeRunStatuses, Run, RunFinishedError } from '#chat/domain/run/run.model'

/** Which Runs a reply may take up and complete, their user may cancel and a retry may follow. */
export class RunPolicy {
  /** A Run still in flight. */
  static readonly isActive = Run.isAnyOf(activeRunStatuses)

  /** A Run no worker has taken yet, the one a reply starts. */
  static readonly isQueued = Run.isAnyOf(['queued'])

  /** A Run a worker answers, the one a reply completes. */
  static readonly isStarted = Run.isAnyOf(['started'])

  /**
   * A started Run is still answered; any other is refused, `RunFinishedError`, as a started Run is
   * left only by a move that ends it.
   */
  static readonly ensureStarted = (run: Run): Effect.Effect<void, RunFinishedError> =>
    RunPolicy.isStarted(run) ? Effect.void : Effect.fail(new RunFinishedError({ id: run.id }))

  /** A Run that failed to reply; one its user cancelled is not retried. */
  static readonly isRetryable = Run.isAnyOf(['failed'])
}
