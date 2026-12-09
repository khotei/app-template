import { assert, describe, it } from '@effect/vitest'
import { Effect, Layer, Runtime } from 'effect'
import { CliError, Command } from 'effect/cli'

import { ChildExitError } from '#scripts/scripts-program.service'
import { reset } from '#scripts/stage/reset.command'
import { StageKindError } from '#scripts/stage/stage.model'
import { StageService } from '#scripts/stage/stage.service'
import {
  layerCliTest,
  layerDotEnvTest,
  NoDotEnvTest,
  recordRemovals,
} from '#testing/cli.test-layer'
import { recordSpawner } from '#testing/spawner.test-fake'

/** Runs `reset` with `argv` over the real services, each over the leaves a case provides. */
const runCli = (argv: ReadonlyArray<string>) =>
  Command.runWith(reset, { version: '0.0.0' })(argv).pipe(Effect.provide(StageService.layer))

const alchemy = ['bun', '--bun', 'runtime/node_modules/.bin/alchemy']
const stage = '--stage=app-template_main'
const treeDotEnv = layerDotEnvTest('STAGE="app-template_main"\n')

describe('reset', () => {
  it.effect("destroys the stage's app stack, then its e2e stack", () =>
    Effect.gen(function* () {
      const spawner = yield* recordSpawner()

      yield* runCli([]).pipe(Effect.provide(Layer.merge(spawner.layer, layerCliTest(treeDotEnv))))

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

      yield* runCli([]).pipe(Effect.provide(Layer.merge(spawner.layer, layerCliTest(tree.layer))))

      assert.deepStrictEqual(yield* tree.removed, ['.alchemy/app.env'])
    }),
  )

  it.effect('hands Alchemy a stage that reads as a flag as the stage, for it to refuse', () =>
    Effect.gen(function* () {
      const spawner = yield* recordSpawner()
      const flagLike = layerDotEnvTest('STAGE="-h"\n')

      yield* runCli([]).pipe(Effect.provide(Layer.merge(spawner.layer, layerCliTest(flagLike))))

      const [destroyApp] = yield* spawner.calls
      assert.strictEqual(destroyApp?.at(-1), '--stage=-h')
    }),
  )

  it.effect.each([{ stage: 'prod' }, { stage: 'pr-12' }])(
    'refuses $stage, naming make app-deploy, and destroys nothing',
    ({ stage }) =>
      Effect.gen(function* () {
        const spawner = yield* recordSpawner()

        const error = yield* runCli(['-s', stage]).pipe(
          Effect.provide(Layer.merge(spawner.layer, layerCliTest(NoDotEnvTest))),
          Effect.flip,
        )

        assert.instanceOf(error, StageKindError)
        assert.include(CliError.getUserMessage(error), 'make app-deploy')
        assert.deepStrictEqual(yield* spawner.calls, [])
      }),
  )

  it.effect("ends with a failed destroy's exit code and destroys nothing after it", () =>
    Effect.gen(function* () {
      const spawner = yield* recordSpawner(3)

      const error = yield* runCli([]).pipe(
        Effect.provide(Layer.merge(spawner.layer, layerCliTest(treeDotEnv))),
        Effect.flip,
      )

      assert.instanceOf(error, ChildExitError)
      assert.strictEqual(Runtime.getErrorExitCode(error), 3)
      assert.deepStrictEqual(yield* spawner.calls, [
        [...alchemy, 'destroy', '-c', 'runtime/app.stack.ts', '--yes', stage],
      ])
    }),
  )
})
