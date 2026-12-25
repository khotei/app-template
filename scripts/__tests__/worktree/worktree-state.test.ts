import { assert, describe, it } from '@effect/vitest'

import { WorktreeState } from '#scripts/worktree/worktree-state'

describe('WorktreeState.isLinked', () => {
  it.each([
    { dirs: ['/repo/.git/worktrees/a', '/repo/.git'], linked: true, tree: 'a linked worktree' },
    { dirs: ['/repo/.git', '/repo/.git'], linked: false, tree: 'the main tree' },
  ])('tells $tree by its git dirs', ({ dirs, linked }) => {
    assert.strictEqual(WorktreeState.isLinked(dirs), linked)
  })
})

describe('WorktreeState.buildLinkedPaths', () => {
  it("builds the linked worktrees' paths of git's list, the main tree left out", () => {
    const printed =
      'worktree /repo\nbranch refs/heads/main\n\nworktree /trees/a\nbranch refs/heads/wt/a\n\nworktree /trees/b\ndetached\n'

    assert.deepStrictEqual(WorktreeState.buildLinkedPaths(printed), ['/trees/a', '/trees/b'])
  })
})
