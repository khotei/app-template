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
    { taken: [], built: 3010 },
    { taken: [3000, 3010], built: 3020 },
    { taken: [3010, 3030], built: 3020 },
  ])(
    "builds the port base past the main tree's that no tree in $taken holds",
    ({ taken, built }) => {
      assert.strictEqual(WorktreeSetup.buildPortBase(taken), built)
    },
  )

  it.each([
    {
      main: 'the key among other lines',
      dotEnv:
        'OTHER_SECRET="other"\nANTHROPIC_API_KEY="sk-test"\nSTAGE="app_main"\nPORT_BASE=3000\n',
      built: 'ANTHROPIC_API_KEY="sk-test"\nSTAGE="app_x"\nPORT_BASE=3010\n',
    },
    { main: 'no key', dotEnv: 'STAGE="app_main"\n', built: 'STAGE="app_x"\nPORT_BASE=3010\n' },
  ])(
    "builds a .env of the main tree's key, the stage and the port base, given $main",
    ({ dotEnv, built }) => {
      assert.strictEqual(
        WorktreeSetup.buildDotEnv(dotEnv, { stage: 'app_x', portBase: 3010 }),
        built,
      )
    },
  )
})
