import { assert, describe, it } from '@effect/vitest'
import { Effect, Runtime } from 'effect'
import { CliError, Command } from 'effect/cli'

import { ChildExitError } from '#scripts/scripts-program.service'
import { StageKindError, StageMissingError } from '#scripts/stage/stage.model'
import { startApp } from '#scripts/stage/start-app.command'
import { alchemy } from '#testing/alchemy.test-util'
import {
  layerDotEnvTest,
  layerStageCliTest,
  NoDotEnvTest,
  recordRemovals,
} from '#testing/cli.test-layer'
import { recordSpawner } from '#testing/spawner.test-fake'

const runCli = Command.runWith(startApp, { version: '0.0.0' })

const stack = ['-c', 'runtime/app.stack.ts']
const dotEnv = 'ANTHROPIC_API_KEY=""\nSTAGE="app-template_main"\n'
const treeDotEnv = layerDotEnvTest(dotEnv)

/** The argvs the spawner records for a start of `stage` in `mode`: the repair, then the run. */
const buildRepair = (stage: string) => [
  ...alchemy,
  'drift',
  '--repair',
  ...stack,
  `--stage=${stage}`,
]
const buildDev = (stage: string, { mode }: { readonly mode: string }) => [
  `APP_MODE=${mode}`,
  ...alchemy,
  'dev',
  ...stack,
  `--stage=${stage}`,
]

describe('start-app', () => {
  it.effect('takes the flag over the .env and runs the stage as drift then dev, in dev mode', () =>
    Effect.gen(function* () {
      const spawner = yield* recordSpawner()

      yield* runCli(['-s', 'app-template_flag']).pipe(
        Effect.provide(layerStageCliTest(spawner, treeDotEnv)),
      )

      assert.deepStrictEqual(yield* spawner.calls, [
        buildRepair('app-template_flag'),
        buildDev('app-template_flag', { mode: 'dev' }),
      ])
    }),
  )

  it.effect.each([{ mode: 'local' }, { mode: 'stack' }])(
    "takes the .env's STAGE without a flag and runs dev in --mode $mode",
    ({ mode }) =>
      Effect.gen(function* () {
        const spawner = yield* recordSpawner()

        yield* runCli(['--mode', mode]).pipe(Effect.provide(layerStageCliTest(spawner, treeDotEnv)))

        assert.deepStrictEqual(yield* spawner.calls, [
          buildRepair('app-template_main'),
          buildDev('app-template_main', { mode }),
        ])
      }),
  )

  it.effect.each([
    { mode: 'stack', removed: ['.alchemy/app.env'] },
    { mode: 'dev', removed: [] },
  ])("removes the tree's env file in --mode $mode: $removed", ({ mode, removed }) =>
    Effect.gen(function* () {
      const spawner = yield* recordSpawner()
      const tree = recordRemovals(dotEnv)

      yield* runCli(['--mode', mode]).pipe(Effect.provide(layerStageCliTest(spawner, tree.layer)))

      assert.deepStrictEqual(yield* tree.removed, removed)
    }),
  )

  it.effect('refuses a stage of a deploy before it runs anything, naming make app-deploy', () =>
    Effect.gen(function* () {
      const spawner = yield* recordSpawner()

      const error = yield* runCli(['-s', 'prod']).pipe(
        Effect.provide(layerStageCliTest(spawner, NoDotEnvTest)),
        Effect.flip,
      )

      assert.instanceOf(error, StageKindError)
      assert.include(CliError.getUserMessage(error), 'make app-deploy')
      assert.deepStrictEqual(yield* spawner.calls, [])
    }),
  )

  it.effect.each([
    { name: 'no .env', tree: NoDotEnvTest },
    { name: 'a .env without STAGE', tree: layerDotEnvTest('ANTHROPIC_API_KEY=""\n') },
  ])('fails naming how to set a stage, given no flag and $name', ({ tree }) =>
    Effect.gen(function* () {
      const spawner = yield* recordSpawner()

      const error = yield* runCli([]).pipe(
        Effect.provide(layerStageCliTest(spawner, tree)),
        Effect.flip,
      )

      assert.instanceOf(error, StageMissingError)
      assert.include(CliError.getUserMessage(error), '-s <stage>')
      assert.include(CliError.getUserMessage(error), 'STAGE')
      assert.deepStrictEqual(yield* spawner.calls, [])
    }),
  )

  it.effect("ends with a child's exit code and spawns nothing after it", () =>
    Effect.gen(function* () {
      const spawner = yield* recordSpawner(3)

      const error = yield* runCli([]).pipe(
        Effect.provide(layerStageCliTest(spawner, treeDotEnv)),
        Effect.flip,
      )

      assert.instanceOf(error, ChildExitError)
      assert.strictEqual(Runtime.getErrorExitCode(error), 3)
      assert.deepStrictEqual(yield* spawner.calls, [buildRepair('app-template_main')])
    }),
  )
})
