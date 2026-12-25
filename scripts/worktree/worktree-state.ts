import { Array as Arr, Filter, Option, pipe, String as Str } from 'effect'

/** What git says of a worktree. */
export class WorktreeState {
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
}
