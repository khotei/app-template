import { Effect } from 'effect'

import { AlchemyStage, type StageKind } from '@app-template/kernel/config'

import { StageKindError } from '#scripts/stage/stage.model'

/** The checks a stage passes before a script runs Alchemy on it; each fails or hands it back. */
export class StagePolicy {
  /** A command runs a stage of its own `kind` alone: a tree's on floci, or `prod` and `pr-<n>`. */
  static readonly ensureKind = Effect.fnUntraced(function* (stage: string, kind: StageKind) {
    if (AlchemyStage.buildKind(stage) !== kind) return yield* new StageKindError({ stage, kind })
    return stage
  })
}
