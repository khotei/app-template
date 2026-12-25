import { assert, describe, it } from '@effect/vitest'
import { Option } from 'effect'

import { WorktreeState } from '#scripts/worktree/worktree-state'
import { Worktree } from '#scripts/worktree/worktree.model'
import { printWorktrees } from '#testing/git.test-util'

describe('WorktreeState.buildGitDirs', () => {
  it.each([
    {
      dirs: Option.some({ commonDir: '/repo/.git', gitDir: '/repo/.git/worktrees/a' }),
      lines: 'both lines',
      printed: '/repo/.git/worktrees/a\n/repo/.git',
    },
    { dirs: Option.none(), lines: 'one line', printed: '/repo/.git' },
  ])('builds the git dirs of $lines', ({ printed, dirs }) => {
    assert.deepStrictEqual(WorktreeState.buildGitDirs(printed), dirs)
  })
})

describe('WorktreeState.isLinked', () => {
  it.each([
    { gitDir: '/repo/.git/worktrees/a', linked: true, tree: 'a linked worktree' },
    { gitDir: '/repo/.git', linked: false, tree: 'the main tree' },
  ])('tells $tree by its git dirs', ({ gitDir, linked }) => {
    assert.strictEqual(WorktreeState.isLinked({ commonDir: '/repo/.git', gitDir }), linked)
  })
})

describe('WorktreeState.buildLinked', () => {
  it.each([
    {
      lines: ['branch refs/heads/wt/a'],
      name: 'a tree on a branch',
      worktree: { branch: Option.some('wt/a'), lock: Option.none() },
    },
    {
      lines: ['detached'],
      name: 'a detached tree',
      worktree: { branch: Option.none(), lock: Option.none() },
    },
    {
      lines: ['detached', 'locked an agent\nworks here'],
      name: 'a tree locked for a reason of two lines',
      worktree: {
        branch: Option.none(),
        lock: Option.some({ reason: Option.some('an agent\nworks here') }),
      },
    },
    {
      lines: ['detached', 'locked'],
      name: 'a tree locked for none',
      worktree: { branch: Option.none(), lock: Option.some({ reason: Option.none() }) },
    },
  ])("builds $name of git's list, the main tree left out", ({ lines, worktree }) => {
    const printed = printWorktrees([['worktree /trees/a', 'HEAD 1a2b', ...lines]])

    assert.deepStrictEqual(
      WorktreeState.buildLinked(printed),
      Option.some([new Worktree({ ...worktree, head: '1a2b', tree: '/trees/a' })]),
    )
  })

  it.each([
    { entry: ['HEAD 1a2b', 'detached'], lacked: 'path' },
    { entry: ['worktree /trees/b', 'detached'], lacked: 'commit' },
  ])('builds nothing of a list with an entry that lacks its $lacked', ({ entry }) => {
    const printed = printWorktrees([['worktree /trees/a', 'HEAD 1a2b', 'detached'], entry])

    assert.deepStrictEqual(WorktreeState.buildLinked(printed), Option.none())
  })
})
