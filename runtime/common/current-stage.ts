import { Effect } from 'effect'

import { Stage } from 'alchemy/Stage'

import { AlchemyStage, type StageKind } from '@app-template/kernel/config'

/** The stage the stack runs, as what differs by its kind reads it. */
export class CurrentStage {
  /**
   * The row of `byKind` for the kind of the stage in context (`AlchemyStage.buildKind`): each
   * table of what differs by kind stays beside the code that reads it, and this alone selects.
   */
  static readonly pick = Effect.fnUntraced(function* <ByKind extends Record<StageKind, unknown>>(
    byKind: ByKind,
  ): Effect.fn.Return<ByKind[StageKind], never, Stage> {
    const stage = yield* Stage
    return byKind[AlchemyStage.buildKind(stage)]
  })
}
