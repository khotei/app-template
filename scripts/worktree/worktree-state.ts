import { Array as Arr, Filter, flow, Option, String as Str } from 'effect'

const worktreePath = Filter.fromPredicateOption(
  flow(Str.match(/^worktree (.+)$/), Option.flatMap(Arr.get(1))),
)

const flociImage = /DEFAULT_FLOCI_IMAGE = "([^"]+)"/

/** What git and a tree's files say of a worktree. */
export class WorktreeState {
  /** A linked worktree's git dir differs from the common one, `git rev-parse`'s two lines. */
  static readonly isLinked = ([gitDir, commonDir]: ReadonlyArray<string>) => gitDir !== commonDir

  /** The paths of `git worktree list --porcelain` but the first, the main tree, which no removal takes. */
  static readonly buildLinkedPaths = flow(Str.split('\n'), Arr.filterMap(worktreePath), Arr.drop(1))

  /**
   * The floci image a tree's installed Alchemy pins, from the source that declares it; no stack
   * of ours pins another. None when no pin is found.
   */
  static readonly buildFlociImage = flow(Str.match(flociImage), Option.flatMap(Arr.get(1)))
}
