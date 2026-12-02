import { assert, describe, it } from '@effect/vitest'
import { Effect, type FileSystem, Layer } from 'effect'
import { CliError, Command } from 'effect/cli'
import type { ChildProcessSpawner } from 'effect/process'

import { preview } from '#scripts/stage/preview.command'
import { StageKindError } from '#scripts/stage/stage.model'
import { StageService } from '#scripts/stage/stage.service'
import { layerCliTest, layerDotEnvTest, NoDotEnvTest } from '#testing/cli.test-layer'
import { recordSpawner } from '#testing/spawner.test-fake'

/** Runs `preview` with `argv` over the real services, each over the leaves a case provides. */
const runCli = (argv: ReadonlyArray<string>) =>
  Command.runWith(preview, { version: '0.0.0' })(argv).pipe(Effect.provide(StageService.layer))

/** Runs `preview` with `argv` in `tree`, spawning through `spawner`. */
const runIn = (
  spawner: { layer: Layer.Layer<ChildProcessSpawner.ChildProcessSpawner> },
  argv: ReadonlyArray<string>,
  tree: Layer.Layer<FileSystem.FileSystem>,
) => runCli(argv).pipe(Effect.provide(Layer.merge(spawner.layer, layerCliTest(tree))))

const alchemy = ['APP_COMPUTE=lambdas', 'bun', '--bun', 'runtime/node_modules/.bin/alchemy']
const stack = ['-c', 'runtime/app.stack.ts']

describe('preview', () => {
  it.effect("runs the tree's preview stage as drift then dev", () =>
    Effect.gen(function* () {
      const spawner = yield* recordSpawner()

      yield* runIn(spawner, [], layerDotEnvTest('STAGE="app-template_main"\n'))

      assert.deepStrictEqual(yield* spawner.calls, [
        [...alchemy, 'drift', '--repair', ...stack, '--stage=app-template_main-preview'],
        [...alchemy, 'dev', ...stack, '--stage=app-template_main-preview'],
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
})
