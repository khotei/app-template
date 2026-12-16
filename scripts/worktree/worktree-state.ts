import { Array as Arr, Filter, Option, pipe, String as Str } from 'effect'

/** What git and a tree's files say of a worktree. */
export class WorktreeState {
  static readonly flociImage = /DEFAULT_FLOCI_IMAGE = "([^"]+)"/

  /** A linked worktree's git dir differs from the common one, `git rev-parse`'s two lines. */
  static readonly isLinked = ([gitDir, commonDir]: ReadonlyArray<string>) => gitDir !== commonDir

  /** The paths of `git worktree list --porcelain` but the first, the main tree, which no removal takes. */
  static readonly buildLinkedPaths = (printed: string) =>
    pipe(
      printed,
      Str.split('\n'),
      Arr.filterMap(
        Filter.fromPredicateOption((line: string) =>
          pipe(
            line,
            Str.match(/^worktree (.+)$/),
            Option.flatMap((groups) => Arr.get(groups, 1)),
          ),
        ),
      ),
      Arr.drop(1),
    )

  /**
   * The floci image a tree's installed Alchemy pins, from the source that declares it; no stack
   * of ours pins another. None when no pin is found.
   *
   * WORKAROUND(no issue): read by a regular expression, as Alchemy exports no pin; it goes with
   * the guard on floci's image (`WorktreePolicy.ensureFlociImage`).
   */
  static readonly buildFlociImage = (source: string) =>
    pipe(
      source,
      Str.match(WorktreeState.flociImage),
      Option.flatMap((groups) => Arr.get(groups, 1)),
    )
}
