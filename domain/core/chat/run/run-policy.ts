import { Array as Arr } from 'effect'

import { type ActiveRun, activeRunStatuses, Run } from '#chat/run/run.model'

/** Which Runs a reply may take up and complete, their user may cancel and a retry may follow. */
export class RunPolicy {
  /** A Run still in flight, told by its status alone, so an interface asks it too. */
  static readonly isActive = <R extends Pick<Run, 'status'>>(
    run: R,
  ): run is Pick<ActiveRun, 'status'> & R => Arr.contains(activeRunStatuses, run.status)

  /** A Run no worker has taken yet, the one a reply starts. */
  static readonly isQueued = Run.isAnyOf(['queued'])

  /** A Run a worker answers, the one a reply completes. */
  static readonly isStarted = Run.isAnyOf(['started'])

  /** A Run that failed to reply; one its user cancelled is not retried. */
  static readonly isRetryable = Run.isAnyOf(['failed'])
}
