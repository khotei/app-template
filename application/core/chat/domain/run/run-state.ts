import { Cause, DateTime, Duration, Option } from 'effect'

import { RunFactory } from '#chat/domain/run/run-factory'
import { RunPolicy } from '#chat/domain/run/run-policy'
import { type FailedRun, type Run, RunOverdueError } from '#chat/domain/run/run.model'

/** What the last write of a Run says of it at a time. */
export class RunState {
  /**
   * How long an active Run may go unwritten: longer than one redelivery of its event waits, itself
   * longer than a handling may run on a Lambda.
   */
  static readonly duration = Duration.minutes(16)

  /** 16 minutes before `now`: an active Run last written before it is overdue at `now`. */
  static readonly buildOverdueBefore = (now: DateTime.Utc): DateTime.Utc =>
    DateTime.subtractDuration(now, RunState.duration)

  /** An overdue `run` failed, with the text of `RunOverdueError`; none for any other. */
  static readonly failIfOverdue = (run: Run, now: DateTime.Utc): Option.Option<FailedRun> =>
    Option.liftPredicate(run, (read) => RunPolicy.isActive(read)).pipe(
      Option.filter(({ updatedAt }) =>
        DateTime.isLessThan(updatedAt, RunState.buildOverdueBefore(now)),
      ),
      Option.map((overdue) =>
        RunFactory.moveToFailed(overdue, Cause.fail(new RunOverdueError({ id: overdue.id }))),
      ),
    )
}
