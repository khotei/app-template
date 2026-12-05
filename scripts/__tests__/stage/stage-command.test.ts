import { assert, describe, it } from '@effect/vitest'

import { StageCommand } from '#scripts/stage/stage-command'

const devStack = ['-c', 'runtime/app.dev.stack.ts'] as const
const prodStack = ['-c', 'runtime/app.prod.stack.ts'] as const
const e2eStack = ['-c', 'runtime/app.e2e.stack.ts'] as const
const stage = 'app-template_main'

describe('StageCommand.buildDev', () => {
  it("repairs the dev stack's drift on the stage, then runs dev on it", () => {
    assert.deepStrictEqual(StageCommand.buildDev(stage), [
      { args: ['drift', '--repair', ...devStack], stage },
      { args: ['dev', ...devStack], stage },
    ])
  })
})

describe('StageCommand.buildDeploy', () => {
  it.each([
    { yes: false, args: ['deploy', ...prodStack] },
    { yes: true, args: ['deploy', ...prodStack, '--yes'] },
  ])('deploys the prod stack on the stage, --yes $yes, as $args', ({ yes, args }) => {
    assert.deepStrictEqual(StageCommand.buildDeploy('prod', { yes }), [{ args, stage: 'prod' }])
  })
})

describe('StageCommand.buildReset', () => {
  it("destroys the stage's dev stack and the e2e run's database, then the preview stage's stack", () => {
    assert.deepStrictEqual(StageCommand.buildReset(stage), [
      { args: ['destroy', ...devStack, '--yes'], stage },
      { args: ['destroy', ...e2eStack, '--yes'], stage },
      { args: ['destroy', ...devStack, '--yes'], stage: 'app-template_main-preview' },
    ])
  })
})

describe('StageCommand.buildRepairE2e', () => {
  it("repairs the e2e stack's drift on the stage", () => {
    assert.deepStrictEqual(StageCommand.buildRepairE2e(stage), [
      { args: ['drift', '--repair', ...e2eStack], stage },
    ])
  })
})
