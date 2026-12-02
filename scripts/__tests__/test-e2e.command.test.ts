import { assert, describe, it } from '@effect/vitest'
import { Effect, Layer, Runtime } from 'effect'
import { Command } from 'effect/cli'

import { ChildExitError } from '#scripts/scripts-foreground'
import { testE2e } from '#scripts/test-e2e.command'
import { layerCliTest, layerDotEnvTest } from '#testing/cli.test-layer'
import { recordSpawner } from '#testing/spawner.test-fake'

const runCli = Command.runWith(testE2e, { version: '0.0.0' })

describe('test-e2e', () => {
  it.effect("repairs the stage's e2e stack, then runs the e2e tests with STAGE set to it", () =>
    Effect.gen(function* () {
      const spawner = yield* recordSpawner()
      const tree = layerDotEnvTest('STAGE="app-template_main"\n')

      yield* runCli([]).pipe(Effect.provide(Layer.merge(spawner.layer, layerCliTest(tree))))

      assert.deepStrictEqual(yield* spawner.calls, [
        [
          'bun',
          '--bun',
          'deployment/node_modules/.bin/alchemy',
          'drift',
          '--repair',
          '-c',
          'deployment/alchemy.e2e.ts',
          '--stage',
          'app-template_main',
        ],
        ['STAGE=app-template_main', 'bun', '--bun', 'vitest', 'run', '--project', 'e2e'],
      ])
    }),
  )

  it.effect("ends with a failed repair's exit code and runs no tests", () =>
    Effect.gen(function* () {
      const spawner = yield* recordSpawner(3)
      const tree = layerDotEnvTest('STAGE="app-template_main"\n')

      const error = yield* runCli([]).pipe(
        Effect.provide(Layer.merge(spawner.layer, layerCliTest(tree))),
        Effect.flip,
      )

      assert.instanceOf(error, ChildExitError)
      assert.strictEqual(Runtime.getErrorExitCode(error), 3)
      assert.deepStrictEqual(yield* spawner.calls, [
        [
          'bun',
          '--bun',
          'deployment/node_modules/.bin/alchemy',
          'drift',
          '--repair',
          '-c',
          'deployment/alchemy.e2e.ts',
          '--stage',
          'app-template_main',
        ],
      ])
    }),
  )
})
