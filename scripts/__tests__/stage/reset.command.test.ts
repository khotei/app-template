import { assert, describe, it } from '@effect/vitest'
import { Effect, Layer, Runtime } from 'effect'
import { Command } from 'effect/cli'

import { ChildExitError } from '#scripts/scripts-foreground'
import { reset } from '#scripts/stage/reset.command'
import { layerCliTest, layerDotEnvTest } from '#testing/cli.test-layer'
import { recordSpawner } from '#testing/spawner.test-fake'

const runCli = Command.runWith(reset, { version: '0.0.0' })

const alchemy = ['bun', '--bun', 'runtime/node_modules/.bin/alchemy']

describe('reset', () => {
  it.effect("destroys the stage's dev stack, then its e2e stack", () =>
    Effect.gen(function* () {
      const spawner = yield* recordSpawner()
      const tree = layerDotEnvTest('STAGE="app-template_main"\n')

      yield* runCli([]).pipe(Effect.provide(Layer.merge(spawner.layer, layerCliTest(tree))))

      assert.deepStrictEqual(yield* spawner.calls, [
        [...alchemy, 'destroy', '-c', 'runtime/app.stack.ts', '--yes', '--stage=app-template_main'],
        [...alchemy, 'destroy', '-c', 'runtime/e2e.stack.ts', '--yes', '--stage=app-template_main'],
      ])
    }),
  )

  it.effect('hands Alchemy a stage that reads as a flag as the stage, for it to refuse', () =>
    Effect.gen(function* () {
      const spawner = yield* recordSpawner()
      const tree = layerDotEnvTest('STAGE="-h"\n')

      yield* runCli([]).pipe(Effect.provide(Layer.merge(spawner.layer, layerCliTest(tree))))

      const [destroyApp] = yield* spawner.calls
      assert.strictEqual(destroyApp?.at(-1), '--stage=-h')
    }),
  )

  it.effect("ends with a failed destroy's exit code and destroys nothing after it", () =>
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
        [...alchemy, 'destroy', '-c', 'runtime/app.stack.ts', '--yes', '--stage=app-template_main'],
      ])
    }),
  )
})
