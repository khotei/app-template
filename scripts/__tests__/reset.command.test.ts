import { assert, describe, it } from '@effect/vitest'
import { Effect, Layer } from 'effect'
import { Command } from 'effect/cli'

import { reset } from '#scripts/reset.command'
import { layerCliTest, layerDotEnvTest } from '#testing/cli.test-layer'
import { recordSpawner } from '#testing/spawner.test-fake'

const runCli = Command.runWith(reset, { version: '0.0.0' })

const alchemy = ['bun', '--bun', 'deployment/node_modules/.bin/alchemy']

describe('reset', () => {
  it.effect("destroys the stage's dev stack, then its e2e stack", () =>
    Effect.gen(function* () {
      const spawner = yield* recordSpawner()
      const tree = layerDotEnvTest('STAGE="app-template_main"\n')

      yield* runCli([]).pipe(Effect.provide(Layer.merge(spawner.layer, layerCliTest(tree))))

      assert.deepStrictEqual(yield* spawner.calls, [
        [
          ...alchemy,
          'destroy',
          '-c',
          'deployment/alchemy.run.ts',
          '--yes',
          '--stage',
          'app-template_main',
        ],
        [
          ...alchemy,
          'destroy',
          '-c',
          'deployment/alchemy.e2e.ts',
          '--yes',
          '--stage',
          'app-template_main',
        ],
      ])
    }),
  )
})
