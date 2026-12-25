import { Result } from 'effect'

import { AlchemyStage, type StageKind } from '@app-template/kernel/config'

import { StageKindError } from '#scripts/stage/stage.model'

/** The checks a stage passes before a script runs Alchemy on it. */
export class StagePolicy {
  /** A command runs a stage of its own `kind` alone: a tree's on floci, or `prod` and `pr-<n>`. */
  static readonly ensureKind = (
    stage: string,
    kind: StageKind,
  ): Result.Result<void, StageKindError> =>
    AlchemyStage.buildKind(stage) === kind
      ? Result.void
      : Result.fail(new StageKindError({ kind, stage }))
}
