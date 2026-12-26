import { assert, describe, it } from '@effect/vitest'

import { WorktreeSetup } from '#scripts/worktree/worktree-setup'

describe('WorktreeSetup.buildStage', () => {
  it('builds the stage <app>_<name>', () => {
    assert.strictEqual(WorktreeSetup.buildStage('app', { name: 'x' }), 'app_x')
  })
})

describe('WorktreeSetup.buildBranch', () => {
  it('builds the branch wt/<name>', () => {
    assert.strictEqual(WorktreeSetup.buildBranch('x'), 'wt/x')
  })
})
