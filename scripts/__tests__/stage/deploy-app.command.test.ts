import { assert, describe, it } from '@effect/vitest'
import { Effect, type FileSystem, Layer } from 'effect'
import { CliError, Command } from 'effect/cli'
import type { ChildProcessSpawner } from 'effect/process'

import { deployApp } from '#scripts/stage/deploy-app.command'
import { StageKindError } from '#scripts/stage/stage.model'
import { StageService } from '#scripts/stage/stage.service'
import { layerCliTest, layerDotEnvTest, NoDotEnvTest } from '#testing/cli.test-layer'
import { recordSpawner } from '#testing/spawner.test-fake'

/** Runs `deploy-app` with `argv` over the real services, each over the leaves a case provides. */
const runCli = (argv: ReadonlyArray<string>) =>
  Command.runWith(deployApp, { version: '0.0.0' })(argv).pipe(Effect.provide(StageService.layer))

/** Runs `deploy-app` with `argv` in `tree`, spawning through `spawner`. */
const runIn = (
  spawner: { layer: Layer.Layer<ChildProcessSpawner.ChildProcessSpawner> },
  argv: ReadonlyArray<string>,
  tree: Layer.Layer<FileSystem.FileSystem>,
) => runCli(argv).pipe(Effect.provide(Layer.merge(spawner.layer, layerCliTest(tree))))

const alchemy = ['bun', '--bun', 'runtime/node_modules/.bin/alchemy']
const stack = ['-c', 'runtime/app.stack.ts']

describe('deploy-app', () => {
  it.effect.each([{ stage: 'prod' }, { stage: 'pr-12' }])('deploys $stage', ({ stage }) =>
    Effect.gen(function* () {
      const spawner = yield* recordSpawner()

      yield* runIn(spawner, ['--stage', stage], NoDotEnvTest)

      assert.deepStrictEqual(yield* spawner.calls, [
        [...alchemy, 'deploy', ...stack, `--stage=${stage}`],
      ])
    }),
  )

  it.effect("approves the deploy's plan with --yes", () =>
    Effect.gen(function* () {
      const spawner = yield* recordSpawner()

      yield* runIn(spawner, ['-s', 'prod', '--yes'], NoDotEnvTest)

      assert.deepStrictEqual(yield* spawner.calls, [
        [...alchemy, 'deploy', ...stack, '--yes', '--stage=prod'],
      ])
    }),
  )

  it.effect.each([
    { name: "the .env's", argv: [] },
    { name: 'a flag naming', argv: ['-s', 'app-template_flag'] },
  ])("refuses $name tree's stage, naming make app-start, and runs nothing", ({ argv }) =>
    Effect.gen(function* () {
      const spawner = yield* recordSpawner()
      const tree = layerDotEnvTest('STAGE="app-template_main"\n')

      const error = yield* runIn(spawner, argv, tree).pipe(Effect.flip)

      assert.instanceOf(error, StageKindError)
      assert.include(CliError.getUserMessage(error), 'make app-start')
      assert.deepStrictEqual(yield* spawner.calls, [])
    }),
  )
})
