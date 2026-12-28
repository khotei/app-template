import { assert, describe, it } from '@effect/vitest'
import { Effect } from 'effect'
import { CliError, Command } from 'effect/cli'

import { ChildExitError } from '#scripts/scripts-program.service'
import { StageKindError } from '#scripts/stage/stage.model'
import { testE2e } from '#scripts/stage/test-e2e.command'
import { alchemy } from '#testing/alchemy.test-util'
import { layerStageCliTest, NoDotEnvTest, StageDotEnvTest } from '#testing/cli.test-layer'
import { recordSpawner } from '#testing/spawner.test-fake'

const repair = [
  ...alchemy,
  'drift',
  '--repair',
  '-c',
  'runtime/app.e2e.stack.ts',
  '--stage=app-template_main',
]

const list = 'bun --bun vitest list --filesOnly --project e2e --changed=origin/main'

const runChanged = [
  'STAGE=app-template_main',
  ...['bun', '--bun', 'vitest', 'run', '--project', 'e2e', '--changed=origin/main'],
]

const runCli = Command.runWith(testE2e, { version: '0.0.0' })

describe('test-e2e', () => {
  it.effect('repairs the e2e stack, then runs every e2e test on the stage', () =>
    Effect.gen(function* () {
      const spawner = yield* recordSpawner()

      yield* runCli([]).pipe(Effect.provide(layerStageCliTest(spawner, StageDotEnvTest)))

      assert.deepStrictEqual(yield* spawner.calls, [
        repair,
        ['STAGE=app-template_main', 'bun', '--bun', 'vitest', 'run', '--project', 'e2e'],
      ])
    }),
  )

  it.effect('repairs the e2e stack, then runs the tests the changes from a ref reach', () =>
    Effect.gen(function* () {
      const spawner = yield* recordSpawner(0, { [list]: '[e2e] apps/e2e/api/chat.e2e.ts\n' })

      yield* runCli(['--changed', 'origin/main']).pipe(
        Effect.provide(layerStageCliTest(spawner, StageDotEnvTest)),
      )

      assert.deepStrictEqual(yield* spawner.calls, [list.split(' '), repair, runChanged])
    }),
  )

  it.effect('leaves the e2e stack as it is when the changes from a ref reach no test', () =>
    Effect.gen(function* () {
      const spawner = yield* recordSpawner()

      yield* runCli(['--changed', 'origin/main']).pipe(
        Effect.provide(layerStageCliTest(spawner, StageDotEnvTest)),
      )

      assert.deepStrictEqual(yield* spawner.calls, [list.split(' '), runChanged])
    }),
  )

  it.effect('fails before any test when the tests a ref reaches cannot be listed', () =>
    Effect.gen(function* () {
      const spawner = yield* recordSpawner(0, { [list]: { exitCode: 1 } })

      const error = yield* runCli(['--changed', 'origin/main']).pipe(
        Effect.provide(layerStageCliTest(spawner, StageDotEnvTest)),
        Effect.flip,
      )

      assert.instanceOf(error, ChildExitError)
      assert.deepStrictEqual(yield* spawner.calls, [list.split(' ')])
    }),
  )

  it.effect('refuses a stage of a deploy before it runs anything, naming make app-deploy', () =>
    Effect.gen(function* () {
      const spawner = yield* recordSpawner()

      const error = yield* runCli(['-s', 'prod']).pipe(
        Effect.provide(layerStageCliTest(spawner, NoDotEnvTest)),
        Effect.flip,
      )

      assert.instanceOf(error, StageKindError)
      assert.include(CliError.getUserMessage(error), 'deploys to AWS')
      assert.include(CliError.getUserMessage(error), 'make app-deploy')
      assert.deepStrictEqual(yield* spawner.calls, [])
    }),
  )
})
