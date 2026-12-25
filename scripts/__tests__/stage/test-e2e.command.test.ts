import { assert, describe, it } from '@effect/vitest'
import { Effect, Runtime } from 'effect'
import { CliError, Command } from 'effect/cli'

import { ChildExitError } from '#scripts/scripts-program.service'
import { StageKindError } from '#scripts/stage/stage.model'
import { testE2e } from '#scripts/stage/test-e2e.command'
import { alchemy } from '#testing/alchemy.test-util'
import { layerDotEnvTest, layerStageCliTest, NoDotEnvTest } from '#testing/cli.test-layer'
import { recordSpawner } from '#testing/spawner.test-fake'

const stage = '--stage=app-template_main'
const treeDotEnv = layerDotEnvTest('STAGE="app-template_main"\n')

const runCli = Command.runWith(testE2e, { version: '0.0.0' })

describe('test-e2e', () => {
  it.effect("repairs the stage's e2e stack, then runs the e2e tests with STAGE set to it", () =>
    Effect.gen(function* () {
      const spawner = yield* recordSpawner()

      yield* runCli([]).pipe(Effect.provide(layerStageCliTest(spawner, treeDotEnv)))

      assert.deepStrictEqual(yield* spawner.calls, [
        [...alchemy, 'drift', '--repair', '-c', 'runtime/app.e2e.stack.ts', stage],
        ['STAGE=app-template_main', 'bun', '--bun', 'vitest', 'run', '--project', 'e2e'],
      ])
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

  it.effect("ends with a failed repair's exit code and runs no tests", () =>
    Effect.gen(function* () {
      const spawner = yield* recordSpawner(3)

      const error = yield* runCli([]).pipe(
        Effect.provide(layerStageCliTest(spawner, treeDotEnv)),
        Effect.flip,
      )

      assert.instanceOf(error, ChildExitError)
      assert.strictEqual(Runtime.getErrorExitCode(error), 3)
      assert.deepStrictEqual(yield* spawner.calls, [
        [...alchemy, 'drift', '--repair', '-c', 'runtime/app.e2e.stack.ts', stage],
      ])
    }),
  )
})
