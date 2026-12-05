import { assert, describe, it } from '@effect/vitest'
import { Effect, Layer, Runtime } from 'effect'
import { Command } from 'effect/cli'

import { ChildExitError } from '#scripts/scripts-program.service'
import { StageService } from '#scripts/stage/stage.service'
import { testE2e } from '#scripts/stage/test-e2e.command'
import { layerCliTest, layerDotEnvTest } from '#testing/cli.test-layer'
import { recordSpawner } from '#testing/spawner.test-fake'

/** Runs `testE2e` with `argv` over the real services, each over the leaves a case provides. */
const runCli = (argv: ReadonlyArray<string>) =>
  Command.runWith(testE2e, { version: '0.0.0' })(argv).pipe(Effect.provide(StageService.layer))

const alchemy = ['bun', '--bun', 'runtime/node_modules/.bin/alchemy']
const stage = '--stage=app-template_main'
const treeDotEnv = layerDotEnvTest('STAGE="app-template_main"\n')

describe('test-e2e', () => {
  it.effect("repairs the stage's e2e stack, then runs the e2e tests with STAGE set to it", () =>
    Effect.gen(function* () {
      const spawner = yield* recordSpawner()

      yield* runCli([]).pipe(Effect.provide(Layer.merge(spawner.layer, layerCliTest(treeDotEnv))))

      assert.deepStrictEqual(yield* spawner.calls, [
        [...alchemy, 'drift', '--repair', '-c', 'runtime/app.e2e.stack.ts', stage],
        ['STAGE=app-template_main', 'bun', '--bun', 'vitest', 'run', '--project', 'e2e'],
      ])
    }),
  )

  it.effect("ends with a failed repair's exit code and runs no tests", () =>
    Effect.gen(function* () {
      const spawner = yield* recordSpawner(3)

      const error = yield* runCli([]).pipe(
        Effect.provide(Layer.merge(spawner.layer, layerCliTest(treeDotEnv))),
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
