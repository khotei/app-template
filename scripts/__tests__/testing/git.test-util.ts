/**
 * A helper: what `git worktree list --porcelain -z` prints, the main tree `/repo`, then `linked`,
 * each entry by its lines.
 */
export const printWorktrees = (linked: ReadonlyArray<ReadonlyArray<string>>) =>
  [['worktree /repo', 'HEAD 1a2b', 'branch refs/heads/main'], ...linked]
    .map((lines) => `${lines.join('\0')}\0\0`)
    .join('')
