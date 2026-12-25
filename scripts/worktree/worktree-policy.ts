import { Array as Arr, Option, Result, Schema, String as Str } from 'effect'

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
  static readonly ensureStage = (stage: string): Result.Result<void, StageInvalidError> =>
    Schema.is(StageName)(stage) ? Result.void : Result.fail(new StageInvalidError({ stage }))

  /** `tree` is a linked worktree, by its git dirs. */
  static readonly ensureLinked = (
    tree: string,
    dirs: WorktreeGitDirs,
  ): Result.Result<void, WorktreeMainError> =>
    WorktreeState.isLinked(dirs) ? Result.void : Result.fail(new WorktreeMainError({ dir: tree }))

  /** The command runs outside `tree`: `here`, the tree it runs in, is another one. */
  static readonly ensureOutside = (
    tree: string,
    here: string,
  ): Result.Result<void, WorktreeCurrentError> =>
    here === tree ? Result.fail(new WorktreeCurrentError({ dir: tree })) : Result.void

  /** A worktree is not locked, as `git worktree remove` keeps one that is. */
  static readonly ensureUnlocked = ({
    lock,
    tree,
  }: Pick<Worktree, 'lock' | 'tree'>): Result.Result<void, WorktreeLockedError> =>
    Option.match(lock, {
      onNone: () => Result.void,
      onSome: ({ reason }) => Result.fail(new WorktreeLockedError({ dir: tree, reason })),
    })

  /** `tree` holds no other worktree: none of `worktrees`, git's list, lies under it. */
  static readonly ensureHoldsNone = (
    tree: string,
    worktrees: ReadonlyArray<Pick<Worktree, 'tree'>>,
  ): Result.Result<void, WorktreeNestedError> =>
    Option.match(
      Arr.findFirst(worktrees, (worktree) => Str.startsWith(worktree.tree, `${tree}/`)),
      {
        onNone: () => Result.void,
        onSome: (held) => Result.fail(new WorktreeNestedError({ dir: tree, worktree: held.tree })),
      },
    )

  /**
   * `tree` holds no uncommitted work: its `git status --porcelain` printed no change and
   * no untracked file.
   */
  static readonly ensureClean = (
    tree: string,
    { status }: { readonly status: string },
  ): Result.Result<void, WorktreeDirtyError> =>
    Str.isEmpty(status) ? Result.void : Result.fail(new WorktreeDirtyError({ dir: tree }))
}
