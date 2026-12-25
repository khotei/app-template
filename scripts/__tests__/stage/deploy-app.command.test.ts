import { assert, describe, it } from '@effect/vitest'
import { Effect } from 'effect'
import { CliError, Command } from 'effect/cli'

import { deployApp } from '#scripts/stage/deploy-app.command'
import { StageKindError } from '#scripts/stage/stage.model'
import { alchemy } from '#testing/alchemy.test-util'
import { layerDotEnvTest, layerStageCliTest, NoDotEnvTest } from '#testing/cli.test-layer'
import { recordSpawner } from '#testing/spawner.test-fake'

const stack = ['-c', 'runtime/app.stack.ts']

const runCli = Command.runWith(deployApp, { version: '0.0.0' })

describe('deploy-app', () => {
  it.effect.each([{ stage: 'prod' }, { stage: 'pr-12' }])('deploys $stage', ({ stage }) =>
    Effect.gen(function* () {
      const spawner = yield* recordSpawner()

      yield* runCli(['--stage', stage]).pipe(
        Effect.provide(layerStageCliTest(spawner, NoDotEnvTest)),
      )

      assert.deepStrictEqual(yield* spawner.calls, [
        [...alchemy, 'deploy', ...stack, `--stage=${stage}`],
      ])
    }),
  )

  it.effect("approves the deploy's plan with --yes", () =>
    Effect.gen(function* () {
      const spawner = yield* recordSpawner()

      yield* runCli(['-s', 'prod', '--yes']).pipe(
        Effect.provide(layerStageCliTest(spawner, NoDotEnvTest)),
      )

      assert.deepStrictEqual(yield* spawner.calls, [
        [...alchemy, 'deploy', ...stack, '--yes', '--stage=prod'],
      ])
    }),
  )

  it.effect.each([
    { argv: [], name: "the .env's" },
    { argv: ['-s', 'app-template_flag'], name: 'a flag naming' },
  ])("refuses $name tree's stage, naming make app-start, and runs nothing", ({ argv }) =>
    Effect.gen(function* () {
      const spawner = yield* recordSpawner()
      const tree = layerDotEnvTest('STAGE="app-template_main"\n')

      const error = yield* runCli(argv).pipe(
        Effect.provide(layerStageCliTest(spawner, tree)),
        Effect.flip,
      )

      assert.instanceOf(error, StageKindError)
      assert.include(CliError.getUserMessage(error), "is a tree's stage")
      assert.include(CliError.getUserMessage(error), 'make app-start')
      assert.deepStrictEqual(yield* spawner.calls, [])
    }),
  )
})
