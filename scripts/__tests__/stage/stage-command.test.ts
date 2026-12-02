import { assert, describe, it } from '@effect/vitest'

import { StageCommand } from '#scripts/stage/stage-command'

const appStack = ['-c', 'runtime/app.stack.ts']

describe('StageCommand.buildRun', () => {
  it.each([
    { stage: 'prod', yes: false, commands: [['deploy', ...appStack]] },
    { stage: 'pr-12', yes: false, commands: [['deploy', ...appStack]] },
    { stage: 'prod', yes: true, commands: [['deploy', ...appStack, '--yes']] },
    {
      stage: 'app-template_main',
      yes: false,
      commands: [
        ['drift', '--repair', ...appStack],
        ['dev', ...appStack],
      ],
    },
    {
      stage: 'app-template_main',
      yes: true,
      commands: [
        ['drift', '--repair', ...appStack],
        ['dev', ...appStack],
      ],
    },
  ])('runs $stage, --yes $yes, as $commands', ({ stage, yes, commands }) => {
    assert.deepStrictEqual(StageCommand.buildRun(stage, { yes }), commands)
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
