import { assert, describe, it } from '@effect/vitest'

import { StageCommand } from '#scripts/stage/stage-command'

const appStack = ['-c', 'runtime/app.stack.ts'] as const
const e2eStack = ['-c', 'runtime/e2e.stack.ts'] as const
const stage = 'app-template_main'

describe('StageCommand.buildDev', () => {
  it("repairs the stage's drift, then runs dev on it, each asking for the apps as processes", () => {
    const env = { APP_COMPUTE: 'processes' }

    assert.deepStrictEqual(StageCommand.buildDev(stage), [
      { args: ['drift', '--repair', ...appStack], stage, env },
      { args: ['dev', ...appStack], stage, env },
    ])
  })
})

describe('StageCommand.buildPreview', () => {
  it("repairs the preview stage's drift, then runs dev on it, each asking for the apps as Lambdas", () => {
    const preview = 'app-template_main-preview'
    const env = { APP_COMPUTE: 'lambdas' }

    assert.deepStrictEqual(StageCommand.buildPreview(stage), [
      { args: ['drift', '--repair', ...appStack], stage: preview, env },
      { args: ['dev', ...appStack], stage: preview, env },
    ])
  })
})

describe('StageCommand.buildDeploy', () => {
  it.each([
    { yes: false, args: ['deploy', ...appStack] },
    { yes: true, args: ['deploy', ...appStack, '--yes'] },
  ])('deploys the apps as Lambdas, --yes $yes, as $args', ({ yes, args }) => {
    assert.deepStrictEqual(StageCommand.buildDeploy('prod', { yes }), [
      { args, stage: 'prod', env: { APP_COMPUTE: 'lambdas' } },
    ])
  })
})

describe('StageCommand.buildReset', () => {
  it("destroys the stage's dev stack and the e2e run's database, then the preview stage's stack", () => {
    assert.deepStrictEqual(StageCommand.buildReset(stage), [
      { args: ['destroy', ...appStack, '--yes'], stage },
      { args: ['destroy', ...e2eStack, '--yes'], stage },
      { args: ['destroy', ...appStack, '--yes'], stage: 'app-template_main-preview' },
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
