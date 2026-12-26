import { Array as Arr, pipe } from 'effect'

/**
 * A helper: what `git worktree list --porcelain -z` prints, the main tree `/repo`, then `linked`,
 * each entry by its lines.
 */
export const printWorktrees = (linked: ReadonlyArray<ReadonlyArray<string>>) =>
  pipe(
    [['worktree /repo', 'HEAD 1a2b', 'branch refs/heads/main'], ...linked],
    Arr.map((lines) => `${Arr.join(lines, '\0')}\0\0`),
    Arr.join(''),
  )
