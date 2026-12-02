import { assert, describe, it } from '@effect/vitest'

import { StageCommand } from '#scripts/stage/stage-command'

const appStack = ['-c', 'runtime/app.stack.ts'] as const

describe('StageCommand.dev', () => {
  it("repairs the stage's drift, then runs dev on it", () => {
    assert.deepStrictEqual(StageCommand.dev, [
      ['drift', '--repair', ...appStack],
      ['dev', ...appStack],
    ])
  })
})

describe('StageCommand.buildDeploy', () => {
  it.each([
    { yes: false, commands: [['deploy', ...appStack]] },
    { yes: true, commands: [['deploy', ...appStack, '--yes']] },
  ])('deploys, --yes $yes, as $commands', ({ yes, commands }) => {
    assert.deepStrictEqual(StageCommand.buildDeploy({ yes }), commands)
  })
})

describe('StageCommand.reset', () => {
  it("destroys the stage's dev stack, then the e2e run's database", () => {
    assert.deepStrictEqual(StageCommand.reset, [
      ['destroy', '-c', 'runtime/app.stack.ts', '--yes'],
      ['destroy', '-c', 'runtime/e2e.stack.ts', '--yes'],
    ])
  })
})

describe('StageCommand.repairE2e', () => {
  it("repairs the e2e stack's drift", () => {
    assert.deepStrictEqual(StageCommand.repairE2e, [
      'drift',
      '--repair',
      '-c',
      'runtime/e2e.stack.ts',
    ])
  })
})
