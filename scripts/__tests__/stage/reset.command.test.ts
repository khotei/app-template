import { assert, describe, it } from '@effect/vitest'
import { Effect, Runtime } from 'effect'
import { CliError, Command } from 'effect/cli'

import { ChildExitError } from '#scripts/scripts-program.service'
import { reset } from '#scripts/stage/reset.command'
import { StageKindError } from '#scripts/stage/stage.model'
import { alchemy } from '#testing/alchemy.test-util'
import {
  layerDotEnvTest,
  layerStageCliTest,
  NoDotEnvTest,
  recordRemovals,
} from '#testing/cli.test-layer'
import { recordSpawner } from '#testing/spawner.test-fake'

const stage = '--stage=app-template_main'
const treeDotEnv = layerDotEnvTest('STAGE="app-template_main"\n')

const runCli = Command.runWith(reset, { version: '0.0.0' })

describe('reset', () => {
  it.effect("destroys the stage's app stack, then its e2e stack", () =>
    Effect.gen(function* () {
      const spawner = yield* recordSpawner()

      yield* runCli([]).pipe(Effect.provide(layerStageCliTest(spawner, treeDotEnv)))

      assert.deepStrictEqual(yield* spawner.calls, [
        [...alchemy, 'destroy', '-c', 'runtime/app.stack.ts', '--yes', stage],
        [...alchemy, 'destroy', '-c', 'runtime/app.e2e.stack.ts', '--yes', stage],
      ])
    }),
  )

  it.effect("removes the tree's env file once the stage is destroyed", () =>
    Effect.gen(function* () {
      const spawner = yield* recordSpawner()
      const tree = recordRemovals('STAGE="app-template_main"\n')

      yield* runCli([]).pipe(Effect.provide(layerStageCliTest(spawner, tree.layer)))

      assert.deepStrictEqual(yield* tree.removed, ['.alchemy/app.env'])
    }),
  )

  it.effect('hands Alchemy a stage that reads as a flag as the stage, for it to refuse', () =>
    Effect.gen(function* () {
      const spawner = yield* recordSpawner()
      const flagLike = layerDotEnvTest('STAGE="-h"\n')

      yield* runCli([]).pipe(Effect.provide(layerStageCliTest(spawner, flagLike)))

      const [destroyApp] = yield* spawner.calls
      assert.strictEqual(destroyApp?.at(-1), '--stage=-h')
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
      assert.include(CliError.getUserMessage(error), 'deploys to AWS')
      assert.include(CliError.getUserMessage(error), 'make app-deploy')
      assert.deepStrictEqual(yield* spawner.calls, [])
    }),
  )

  it.effect(
    "ends with a failed destroy's exit code, and neither destroys nor removes anything after it",
    () =>
      Effect.gen(function* () {
        const spawner = yield* recordSpawner(3)
        const tree = recordRemovals('STAGE="app-template_main"\n')

        const error = yield* runCli([]).pipe(
          Effect.provide(layerStageCliTest(spawner, tree.layer)),
          Effect.flip,
        )

        assert.instanceOf(error, ChildExitError)
        assert.strictEqual(Runtime.getErrorExitCode(error), 3)
        assert.deepStrictEqual(yield* spawner.calls, [
          [...alchemy, 'destroy', '-c', 'runtime/app.stack.ts', '--yes', stage],
        ])
        assert.deepStrictEqual(yield* tree.removed, [])
      }),
  )
})
