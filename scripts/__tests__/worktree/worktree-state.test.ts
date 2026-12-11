import { assert, describe, it } from '@effect/vitest'
import { Option } from 'effect'

import { WorktreeState } from '#scripts/worktree/worktree-state'

describe('WorktreeState', () => {
  it.each([
    { tree: 'a linked worktree', dirs: ['/repo/.git/worktrees/a', '/repo/.git'], linked: true },
    { tree: 'the main tree', dirs: ['/repo/.git', '/repo/.git'], linked: false },
  ])('tells $tree by its git dirs', ({ dirs, linked }) => {
    assert.strictEqual(WorktreeState.isLinked(dirs), linked)
  })

  it("builds the linked worktrees' paths of git's list, the main tree left out", () => {
    const printed =
      'worktree /repo\nbranch refs/heads/main\n\nworktree /trees/a\nbranch refs/heads/wt/a\n\nworktree /trees/b\ndetached\n'

    assert.deepStrictEqual(WorktreeState.buildLinkedPaths(printed), ['/trees/a', '/trees/b'])
  })

  it.each([
    {
      source: 'a pin',
      text: 'export const DEFAULT_FLOCI_IMAGE = "ghcr.io/alchemy-run/floci:2.4.0-alchemy.3";\n',
      image: Option.some('ghcr.io/alchemy-run/floci:2.4.0-alchemy.3'),
    },
    { source: 'no pin', text: 'export const other = "x";\n', image: Option.none() },
  ])("builds the floci image a tree's Alchemy pins, given $source", ({ text, image }) => {
    assert.deepStrictEqual(WorktreeState.buildFlociImage(text), image)
  })
})
