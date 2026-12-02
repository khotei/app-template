import { assert, describe, it } from '@effect/vitest'
import { Effect, type FileSystem, Layer, Runtime } from 'effect'
import { CliError, Command } from 'effect/cli'
import type { ChildProcessSpawner } from 'effect/process'

import { run } from '#scripts/run.command'
import { ChildExitError } from '#scripts/scripts-foreground'
import { StageInvalidError, StageMissingError } from '#scripts/scripts-stage'
import { layerCliTest, layerDotEnvTest, NoDotEnvTest } from '#testing/cli.test-layer'
import { recordSpawner } from '#testing/spawner.test-fake'

const runCli = Command.runWith(run, { version: '0.0.0' })

/** Runs `run` with `argv` in `tree`, spawning through `spawner`. */
const runIn = (
  spawner: { layer: Layer.Layer<ChildProcessSpawner.ChildProcessSpawner> },
  argv: ReadonlyArray<string>,
  tree: Layer.Layer<FileSystem.FileSystem>,
) => runCli(argv).pipe(Effect.provide(Layer.merge(spawner.layer, layerCliTest(tree))))

const alchemy = ['bun', '--bun', 'runtime/node_modules/.bin/alchemy']
const stack = ['-c', 'runtime/app.stack.ts']
const treeDotEnv = layerDotEnvTest('ANTHROPIC_API_KEY=""\nSTAGE="app-template_main"\n')

describe('run', () => {
  it.effect('takes the flag over the .env and runs a tree stage as drift then dev', () =>
    Effect.gen(function* () {
      const spawner = yield* recordSpawner()

      yield* runIn(spawner, ['-s', 'app-template_flag'], treeDotEnv)

      assert.deepStrictEqual(yield* spawner.calls, [
        [...alchemy, 'drift', '--repair', ...stack, '--stage', 'app-template_flag'],
        [...alchemy, 'dev', ...stack, '--stage', 'app-template_flag'],
      ])
    }),
  )

  it.effect("takes the .env's STAGE without a flag", () =>
    Effect.gen(function* () {
      const spawner = yield* recordSpawner()

      yield* runIn(spawner, [], treeDotEnv)

      assert.deepStrictEqual(yield* spawner.calls, [
        [...alchemy, 'drift', '--repair', ...stack, '--stage', 'app-template_main'],
        [...alchemy, 'dev', ...stack, '--stage', 'app-template_main'],
      ])
    }),
  )

  it.effect.each([{ stage: 'prod' }, { stage: 'pr-12' }])('deploys $stage', ({ stage }) =>
    Effect.gen(function* () {
      const spawner = yield* recordSpawner()

      yield* runIn(spawner, ['--stage', stage], NoDotEnvTest)

      assert.deepStrictEqual(yield* spawner.calls, [
        [...alchemy, 'deploy', ...stack, '--stage', stage],
      ])
    }),
  )

  it.effect("approves a deploy's plan with --yes", () =>
    Effect.gen(function* () {
      const spawner = yield* recordSpawner()

      yield* runIn(spawner, ['-s', 'prod', '--yes'], NoDotEnvTest)

      assert.deepStrictEqual(yield* spawner.calls, [
        [...alchemy, 'deploy', ...stack, '--yes', '--stage', 'prod'],
      ])
    }),
  )

  it.effect('passes --yes to neither drift nor dev', () =>
    Effect.gen(function* () {
      const spawner = yield* recordSpawner()

      yield* runIn(spawner, ['--yes'], treeDotEnv)

      assert.deepStrictEqual(yield* spawner.calls, [
        [...alchemy, 'drift', '--repair', ...stack, '--stage', 'app-template_main'],
        [...alchemy, 'dev', ...stack, '--stage', 'app-template_main'],
      ])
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

  it.effect('refuses a name Alchemy refuses, before any spawn', () =>
    Effect.gen(function* () {
      const spawner = yield* recordSpawner()

      const error = yield* runIn(spawner, ['-s', 'Bad name'], treeDotEnv).pipe(Effect.flip)

      assert.instanceOf(error, StageInvalidError)
      assert.strictEqual(error.stage, 'Bad name')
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
        [...alchemy, 'drift', '--repair', ...stack, '--stage', 'app-template_main'],
      ])
    }),
  )
})
