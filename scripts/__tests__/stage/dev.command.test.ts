import { assert, describe, it } from '@effect/vitest'
import { Effect, type FileSystem, Layer, Runtime } from 'effect'
import { CliError, Command } from 'effect/cli'
import type { ChildProcessSpawner } from 'effect/process'

import { ChildExitError } from '#scripts/scripts-program.service'
import { dev } from '#scripts/stage/dev.command'
import { StageKindError, StageMissingError } from '#scripts/stage/stage.model'
import { StageService } from '#scripts/stage/stage.service'
import { layerCliTest, layerDotEnvTest, NoDotEnvTest } from '#testing/cli.test-layer'
import { recordSpawner } from '#testing/spawner.test-fake'

/** Runs `dev` with `argv` over the real services, each over the leaves a case provides. */
const runCli = (argv: ReadonlyArray<string>) =>
  Command.runWith(dev, { version: '0.0.0' })(argv).pipe(Effect.provide(StageService.layer))

/** Runs `dev` with `argv` in `tree`, spawning through `spawner`. */
const runIn = (
  spawner: { layer: Layer.Layer<ChildProcessSpawner.ChildProcessSpawner> },
  argv: ReadonlyArray<string>,
  tree: Layer.Layer<FileSystem.FileSystem>,
) => runCli(argv).pipe(Effect.provide(Layer.merge(spawner.layer, layerCliTest(tree))))

const alchemy = ['APP_COMPUTE=processes', 'bun', '--bun', 'runtime/node_modules/.bin/alchemy']
const stack = ['-c', 'runtime/app.stack.ts']
const treeDotEnv = layerDotEnvTest('ANTHROPIC_API_KEY=""\nSTAGE="app-template_main"\n')

describe('dev', () => {
  it.effect(
    'takes the flag over the .env and runs the stage as drift then dev, the apps as processes',
    () =>
      Effect.gen(function* () {
        const spawner = yield* recordSpawner()

        yield* runIn(spawner, ['-s', 'app-template_flag'], treeDotEnv)

        assert.deepStrictEqual(yield* spawner.calls, [
          [...alchemy, 'drift', '--repair', ...stack, '--stage=app-template_flag'],
          [...alchemy, 'dev', ...stack, '--stage=app-template_flag'],
        ])
      }),
  )

  it.effect("takes the .env's STAGE without a flag", () =>
    Effect.gen(function* () {
      const spawner = yield* recordSpawner()

      yield* runIn(spawner, [], treeDotEnv)

      assert.deepStrictEqual(yield* spawner.calls, [
        [...alchemy, 'drift', '--repair', ...stack, '--stage=app-template_main'],
        [...alchemy, 'dev', ...stack, '--stage=app-template_main'],
      ])
    }),
  )

  it.effect.each([{ stage: 'prod' }, { stage: 'pr-12' }])(
    'refuses $stage, naming make deploy, and runs nothing',
    ({ stage }) =>
      Effect.gen(function* () {
        const spawner = yield* recordSpawner()

        const error = yield* runIn(spawner, ['-s', stage], NoDotEnvTest).pipe(Effect.flip)

        assert.instanceOf(error, StageKindError)
        assert.include(CliError.getUserMessage(error), 'make deploy')
        assert.deepStrictEqual(yield* spawner.calls, [])
      }),
  )

  it.effect.each([
    { name: 'no .env', tree: NoDotEnvTest },
    { name: 'a .env without STAGE', tree: layerDotEnvTest('ANTHROPIC_API_KEY=""\n') },
  ])('fails naming how to set a stage, given no flag and $name', ({ tree }) =>
    Effect.gen(function* () {
      const spawner = yield* recordSpawner()

      const error = yield* runIn(spawner, [], tree).pipe(Effect.flip)

      assert.instanceOf(error, StageMissingError)
      assert.include(CliError.getUserMessage(error), '-s <stage>')
      assert.include(CliError.getUserMessage(error), 'STAGE')
      assert.deepStrictEqual(yield* spawner.calls, [])
    }),
  )

  it.effect("ends with a child's exit code and spawns nothing after it", () =>
    Effect.gen(function* () {
      const spawner = yield* recordSpawner(3)

      const error = yield* runIn(spawner, [], treeDotEnv).pipe(Effect.flip)

      assert.instanceOf(error, ChildExitError)
      assert.strictEqual(Runtime.getErrorExitCode(error), 3)
      assert.deepStrictEqual(yield* spawner.calls, [
        [...alchemy, 'drift', '--repair', ...stack, '--stage=app-template_main'],
      ])
    }),
  )
})
