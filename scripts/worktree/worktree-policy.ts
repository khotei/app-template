import { Effect, Schema, String as Str } from 'effect'

import {
  FlociImageMismatchError,
  StageInvalidError,
  StageName,
  WorktreeDirtyError,
  WorktreeMainError,
} from '#scripts/worktree/worktree.model'
import { WorktreeState } from '#scripts/worktree/worktree-state'

/** The checks a worktree passes before the scripts change it; each fails or hands its value back. */
export class WorktreePolicy {
  /** A worktree's stage is a name Alchemy's CLI takes. */
  static readonly ensureStage = Effect.fnUntraced(function* (stage: string) {
    if (!Schema.is(StageName)(stage)) return yield* new StageInvalidError({ stage })
    return stage
  })

  /**
   * `tree` is a linked worktree, by its git dirs `[gitDir, commonDir]`; hands back the common dir,
   * whose folder is the main tree.
   */
  static readonly ensureLinked = Effect.fnUntraced(function* (
    tree: string,
    dirs: ReadonlyArray<string>,
  ) {
    if (!WorktreeState.isLinked(dirs)) return yield* new WorktreeMainError({ dir: tree })
    const [, commonDir = ''] = dirs
    return commonDir
  })

  /** `tree` holds no uncommitted work: its `git status --porcelain` printed nothing. */
  static readonly ensureClean = Effect.fnUntraced(function* (tree: string, status: string) {
    if (!Str.isEmpty(status)) return yield* new WorktreeDirtyError({ dir: tree })
  })

  /**
   * `tree`'s reset recreates no floci of another image: the `running` one, empty when floci is
   * down, is the image `pinned` by the tree's Alchemy.
   */
  static readonly ensureFlociImage = Effect.fnUntraced(function* (
    tree: string,
    { pinned, running }: { readonly pinned: string; readonly running: string },
  ) {
    if (!Str.isEmpty(running) && running !== pinned) {
      return yield* new FlociImageMismatchError({ dir: tree, image: pinned, running })
    }
  })
}
