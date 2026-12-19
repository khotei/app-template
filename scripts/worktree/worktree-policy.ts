import { Array as Arr, Effect, Option, Schema, String as Str } from 'effect'

import {
  FlociImageMismatchError,
  StageInvalidError,
  StageName,
  WorktreeCurrentError,
  WorktreeDirtyError,
  WorktreeMainError,
  WorktreeNestedError,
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
   * whose folder is the main tree. Dirs with no common dir are a defect: no caller settles them.
   */
  static readonly ensureLinked = Effect.fnUntraced(function* (
    tree: string,
    dirs: ReadonlyArray<string>,
  ) {
    const commonDir = Arr.get(dirs, 1)
    if (Option.isNone(commonDir)) return yield* Effect.die(`git printed no common dir of ${tree}`)
    if (!WorktreeState.isLinked(dirs)) return yield* new WorktreeMainError({ dir: tree })
    return commonDir.value
  })

  /** The command runs outside `tree`: `here`, the tree it runs in, is another one. */
  static readonly ensureOutside = Effect.fnUntraced(function* (tree: string, here: string) {
    if (here === tree) return yield* new WorktreeCurrentError({ dir: tree })
  })

  /** `tree` holds no other worktree: no path of `worktrees`, git's list, lies under it. */
  static readonly ensureHoldsNone = Effect.fnUntraced(function* (
    tree: string,
    worktrees: ReadonlyArray<string>,
  ) {
    const held = Arr.findFirst(worktrees, (worktree) => Str.startsWith(worktree, `${tree}/`))
    if (Option.isSome(held)) {
      return yield* new WorktreeNestedError({ dir: tree, worktree: held.value })
    }
  })

  /** `tree` holds no uncommitted work: its `git status --porcelain` printed nothing. */
  static readonly ensureClean = Effect.fnUntraced(function* (
    tree: string,
    { status }: { readonly status: string },
  ) {
    if (!Str.isEmpty(status)) return yield* new WorktreeDirtyError({ dir: tree })
  })

  /**
   * `tree`'s reset recreates no floci of another image: the `running` one, empty when floci is
   * down, is the image `pinned` by the tree's Alchemy.
   *
   * WORKAROUND(no issue): Alchemy recreates the one floci container, every tree's stages with it,
   * when its image differs from the run's; the guard goes when it keeps a running floci.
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
