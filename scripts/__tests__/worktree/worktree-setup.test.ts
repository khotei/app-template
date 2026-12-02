import { assert, describe, it } from '@effect/vitest'

import { WorktreeSetup } from '#scripts/worktree/worktree-setup'

describe('WorktreeSetup', () => {
  it('builds the stage <app>_<name>', () => {
    assert.strictEqual(WorktreeSetup.buildStage('app', 'x'), 'app_x')
  })

  it('builds the branch wt/<name>', () => {
    assert.strictEqual(WorktreeSetup.buildBranch('x'), 'wt/x')
  })

  it.each([
    {
      main: 'the key among other lines',
      dotEnv: 'OTHER_SECRET="other"\nANTHROPIC_API_KEY="sk-test"\nSTAGE="app_main"\n',
      built: 'ANTHROPIC_API_KEY="sk-test"\nSTAGE="app_x"\n',
    },
    { main: 'no key', dotEnv: 'STAGE="app_main"\n', built: 'STAGE="app_x"\n' },
  ])("builds a .env of the main tree's key and the stage, given $main", ({ dotEnv, built }) => {
    assert.strictEqual(WorktreeSetup.buildDotEnv(dotEnv, 'app_x'), built)
  })
})
