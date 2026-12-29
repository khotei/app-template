import { type DateTime, Option } from 'effect'

import { RunState } from '#chat/domain/run/run-state'
import type { FailedRun, Run } from '#chat/domain/run/run.model'
import type { RunUpdate } from '#chat/infra/data/run.repository'

/** A chat's newest Run once overdue, which the act that needs its place ends. */
export class OverdueRun {
  /** The write that ends `newest`, overdue at `now`, under the status read; else none. */
  static readonly buildUpdate = (
    newest: Option.Option<Run>,
    now: DateTime.Utc,
  ): Option.Option<RunUpdate<FailedRun>> =>
    Option.flatMap(newest, (read) =>
      Option.map(RunState.failIfOverdue(read, now), (run) => ({
        run,
        where: { status: [read.status] },
      })),
    )
}
