import { Effect, type Option } from 'effect'

import type { RunColumns } from '@app-template/kernel/data'

import type { ActiveRun, Run } from '#chat/domain/run/run.model'

/** A Run's row as the variant its status makes it; a row whose columns disagree with it dies. */
export class RunRowMapper {
  static readonly toRun = (row: Option.Option<RunColumns>): Effect.Effect<Option.Option<Run>> =>
    Effect.die(['todo', row])

  /** Dies on a row of a settled Run: the read names the active statuses. */
  static readonly toActiveRun = (
    row: Option.Option<RunColumns>,
  ): Effect.Effect<Option.Option<ActiveRun>> => Effect.die(['todo', row])
}
