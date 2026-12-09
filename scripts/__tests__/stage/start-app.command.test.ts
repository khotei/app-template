import { assert, describe, it } from '@effect/vitest'
import { Effect, type FileSystem, Layer, Runtime } from 'effect'
import { CliError, Command } from 'effect/cli'
import type { ChildProcessSpawner } from 'effect/process'

import { ChildExitError } from '#scripts/scripts-program.service'
import { StageKindError, StageMissingError } from '#scripts/stage/stage.model'
import { StageService } from '#scripts/stage/stage.service'
import { startApp } from '#scripts/stage/start-app.command'
import {
  layerCliTest,
  layerDotEnvTest,
  NoDotEnvTest,
  recordRemovals,
} from '#testing/cli.test-layer'
import { recordSpawner } from '#testing/spawner.test-fake'

/** Runs `start-app` with `argv` over the real services, each over the leaves a case provides. */
const runCli = (argv: ReadonlyArray<string>) =>
  Command.runWith(startApp, { version: '0.0.0' })(argv).pipe(Effect.provide(StageService.layer))

/** Runs `start-app` with `argv` in `tree`, spawning through `spawner`. */
const runIn = (
  spawner: { layer: Layer.Layer<ChildProcessSpawner.ChildProcessSpawner> },
  argv: ReadonlyArray<string>,
  tree: Layer.Layer<FileSystem.FileSystem>,
) => runCli(argv).pipe(Effect.provide(Layer.merge(spawner.layer, layerCliTest(tree))))

const alchemy = ['bun', '--bun', 'runtime/node_modules/.bin/alchemy']
const stack = ['-c', 'runtime/app.stack.ts']
const dotEnv = 'ANTHROPIC_API_KEY=""\nSTAGE="app-template_main"\n'
const treeDotEnv = layerDotEnvTest(dotEnv)

/** The argv the spawner records for Alchemy's `command`, run in `mode` on `stage`. */
const buildRun = (command: ReadonlyArray<string>, mode: string, stage: string) => [
  `APP_MODE=${mode}`,
  ...alchemy,
  ...command,
  ...stack,
  `--stage=${stage}`,
]

describe('start-app', () => {
  it.effect('takes the flag over the .env and runs the stage as drift then dev, in dev mode', () =>
    Effect.gen(function* () {
      const spawner = yield* recordSpawner()

      yield* runIn(spawner, ['-s', 'app-template_flag'], treeDotEnv)

      assert.deepStrictEqual(yield* spawner.calls, [
        buildRun(['drift', '--repair'], 'dev', 'app-template_flag'),
        buildRun(['dev'], 'dev', 'app-template_flag'),
      ])
    }),
  )

  it.effect.each([{ mode: 'local' }, { mode: 'stack' }])(
    "takes the .env's STAGE without a flag and runs both in --mode $mode",
    ({ mode }) =>
      Effect.gen(function* () {
        const spawner = yield* recordSpawner()

        yield* runIn(spawner, ['--mode', mode], treeDotEnv)

        assert.deepStrictEqual(yield* spawner.calls, [
          buildRun(['drift', '--repair'], mode, 'app-template_main'),
          buildRun(['dev'], mode, 'app-template_main'),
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

      yield* runIn(spawner, ['--mode', mode], tree.layer)

      assert.deepStrictEqual(yield* tree.removed, removed)
    }),
  )

  it.effect.each([{ stage: 'prod' }, { stage: 'pr-12' }])(
    'refuses $stage, naming make app-deploy, and runs nothing',
    ({ stage }) =>
      Effect.gen(function* () {
        const spawner = yield* recordSpawner()

        const error = yield* runIn(spawner, ['-s', stage], NoDotEnvTest).pipe(Effect.flip)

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
        buildRun(['drift', '--repair'], 'dev', 'app-template_main'),
      ])
    }),
  )
})
