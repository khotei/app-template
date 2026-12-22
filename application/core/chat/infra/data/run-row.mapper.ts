import type { Effect, Option } from 'effect'

import type { RunColumns } from '@app-template/kernel/data'
import { SchemaRowCodec } from '@app-template/packages/schema'

import { ActiveRun, Run } from '#chat/domain/run/run.model'

/** A Run's row as the variant its status makes it; a row whose columns disagree with it dies. */
export class RunRowMapper {
  static readonly toRun = (row: Option.Option<RunColumns>): Effect.Effect<Option.Option<Run>> =>
    SchemaRowCodec.decodeUnknownOne(Run)(row)

  /** Dies on a row of a settled Run: the read names the active statuses. */
  static readonly toActiveRun = (
    row: Option.Option<RunColumns>,
  ): Effect.Effect<Option.Option<ActiveRun>> => SchemaRowCodec.decodeUnknownOne(ActiveRun)(row)
}
