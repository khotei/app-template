import { Effect } from 'effect'

import { AlchemyStage, type StageKind } from '@app-template/kernel/config'

import { StageKindError } from '#scripts/stage/stage.model'

/** The checks a stage passes before a script runs Alchemy on it. */
export class StagePolicy {
  /** A command runs a stage of its own `kind` alone: a tree's on floci, or `prod` and `pr-<n>`. */
  static readonly ensureKind = (
    stage: string,
    kind: StageKind,
  ): Effect.Effect<void, StageKindError> =>
    AlchemyStage.buildKind(stage) === kind
      ? Effect.void
      : Effect.fail(new StageKindError({ kind, stage }))
}
