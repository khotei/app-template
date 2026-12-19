import { assert, describe, it } from '@effect/vitest'
import { Effect } from 'effect'

import { StageCommand } from '#scripts/stage/stage-command'

const appStack = ['-c', 'runtime/app.stack.ts'] as const
const e2eStack = ['-c', 'runtime/app.e2e.stack.ts'] as const
const stage = 'app-template_main'

describe('StageCommand.buildStart', () => {
  it.effect(
    "repairs the app stack's drift on the stage, then runs dev on it, both in the mode",
    () =>
      Effect.gen(function* () {
        const env = { APP_MODE: 'local' }

        const commands = yield* StageCommand.buildStart(stage, 'local')

        assert.deepStrictEqual(commands, [
          { args: ['drift', '--repair', ...appStack], stage, env },
          { args: ['dev', ...appStack], stage, env },
        ])
      }),
  )
})

describe('StageCommand.buildDeploy', () => {
  it.each([
    { yes: false, args: ['deploy', ...appStack] },
    { yes: true, args: ['deploy', ...appStack, '--yes'] },
  ])('deploys the app stack on the stage, --yes $yes, as $args', ({ yes, args }) => {
    assert.deepStrictEqual(StageCommand.buildDeploy('prod', { yes }), [{ args, stage: 'prod' }])
  })
})

describe('StageCommand.buildReset', () => {
  it("destroys the stage's app stack, then the e2e run's database", () => {
    assert.deepStrictEqual(StageCommand.buildReset(stage), [
      { args: ['destroy', ...appStack, '--yes'], stage },
      { args: ['destroy', ...e2eStack, '--yes'], stage },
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
