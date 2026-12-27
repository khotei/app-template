import { Array as Arr, Effect, Option, Schema, String as Str } from 'effect'

import { WorktreeState } from '#scripts/worktree/worktree-state'
import {
  StageInvalidError,
  StageName,
  type Worktree,
  WorktreeCurrentError,
  WorktreeDirtyError,
  type WorktreeGitDirs,
  WorktreeLockedError,
  WorktreeMainError,
  WorktreeNestedError,
} from '#scripts/worktree/worktree.model'

/** The checks a worktree passes before the scripts change it. */
export class WorktreePolicy {
  /** A worktree's stage is a name Alchemy's CLI takes. */
  static readonly ensureStage = (stage: string): Effect.Effect<void, StageInvalidError> =>
    Schema.is(StageName)(stage) ? Effect.void : Effect.fail(new StageInvalidError({ stage }))

  /** `tree` is a linked worktree, by its git dirs. */
  static readonly ensureLinked = (
    tree: string,
    dirs: WorktreeGitDirs,
  ): Effect.Effect<void, WorktreeMainError> =>
    WorktreeState.isLinked(dirs) ? Effect.void : Effect.fail(new WorktreeMainError({ dir: tree }))

  /** The command runs outside `tree`: `here`, the tree it runs in, is another one. */
  static readonly ensureOutside = (
    tree: string,
    here: string,
  ): Effect.Effect<void, WorktreeCurrentError> =>
    here === tree ? Effect.fail(new WorktreeCurrentError({ dir: tree })) : Effect.void

  /** A worktree is not locked, as `git worktree remove` keeps one that is. */
  static readonly ensureUnlocked = ({
    lock,
    tree,
  }: Pick<Worktree, 'lock' | 'tree'>): Effect.Effect<void, WorktreeLockedError> =>
    Option.match(lock, {
      onNone: () => Effect.void,
      onSome: ({ reason }) => Effect.fail(new WorktreeLockedError({ dir: tree, reason })),
    })

  /** `tree` holds no other worktree: none of `worktrees`, git's list, lies under it. */
  static readonly ensureHoldsNone = (
    tree: string,
    worktrees: ReadonlyArray<Pick<Worktree, 'tree'>>,
  ): Effect.Effect<void, WorktreeNestedError> =>
    Option.match(
      Arr.findFirst(worktrees, (worktree) => Str.startsWith(worktree.tree, `${tree}/`)),
      {
        onNone: () => Effect.void,
        onSome: (held) => Effect.fail(new WorktreeNestedError({ dir: tree, worktree: held.tree })),
      },
    )

  /**
   * `tree` holds no uncommitted work: its `git status --porcelain` printed no change and
   * no untracked file.
   */
  static readonly ensureClean = (
    tree: string,
    { status }: { readonly status: string },
  ): Effect.Effect<void, WorktreeDirtyError> =>
    Str.isEmpty(status) ? Effect.void : Effect.fail(new WorktreeDirtyError({ dir: tree }))
}
