import { Array as Arr, Option, pipe, String as Str } from 'effect'

import { Worktree, type WorktreeGitDirs } from '#scripts/worktree/worktree.model'

/** What the line `name` of an entry of git's list says, empty where the name stands alone. */
const findAttribute = (lines: ReadonlyArray<string>, { name }: { readonly name: string }) =>
  pipe(
    lines,
    Arr.findFirst((line) => line === name || Str.startsWith(line, `${name} `)),
    Option.map((line) => Str.slice(name.length + 1)(line)),
  )

/** What git says of a worktree. */
export class WorktreeState {
  /** The two lines of `git rev-parse --git-dir --git-common-dir`; none where one is missing. */
  static readonly buildGitDirs = (printed: string): Option.Option<WorktreeGitDirs> => {
    const lines = Str.split(printed, '\n')
    return Option.all({ commonDir: Arr.get(lines, 1), gitDir: Arr.get(lines, 0) })
  }

  /** A linked worktree's git dir differs from the common one. */
  static readonly isLinked = ({ gitDir, commonDir }: WorktreeGitDirs): boolean =>
    gitDir !== commonDir

  /**
   * `git worktree list --porcelain -z` but its first, the main tree, which no removal takes; none
   * where an entry lacks its path or its commit.
   */
  static readonly buildLinked = (printed: string): Option.Option<ReadonlyArray<Worktree>> =>
    pipe(
      printed,
      Str.split('\0\0'),
      // The list ends as each of its entries does, so its last piece is empty.
      Arr.filter((entry) => Str.isNonEmpty(entry)),
      Arr.drop(1),
      Arr.map((entry) => {
        const lines = Str.split(entry, '\0')
        return Option.map(
          Option.all({
            head: findAttribute(lines, { name: 'HEAD' }),
            tree: findAttribute(lines, { name: 'worktree' }),
          }),
          ({ head, tree }) =>
            new Worktree({
              branch: Option.map(findAttribute(lines, { name: 'branch' }), (ref) =>
                Str.replace('refs/heads/', '')(ref),
              ),
              head,
              lock: Option.map(findAttribute(lines, { name: 'locked' }), (reason) => ({
                reason: Option.liftPredicate(reason, (text) => Str.isNonEmpty(text)),
              })),
              tree,
            }),
        )
      }),
      (worktrees) => Option.all(worktrees),
    )
}
