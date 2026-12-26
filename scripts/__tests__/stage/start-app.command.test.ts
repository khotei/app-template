import { assert, describe, it } from '@effect/vitest'
import { Effect } from 'effect'
import { CliError, Command } from 'effect/cli'

import { StageKindError } from '#scripts/stage/stage.model'
import { startApp } from '#scripts/stage/start-app.command'
import { layerDotEnvTest, layerStageCliTest } from '#testing/cli.test-layer'
import { recordSpawner } from '#testing/spawner.test-fake'

const treeDotEnv = layerDotEnvTest('STAGE="app-template_main"\n')

const runCli = Command.runWith(startApp, { version: '0.0.0' })

describe('start-app', () => {
  it.effect('refuses a stage of a deploy before it runs anything, naming make app-deploy', () =>
    Effect.gen(function* () {
      const spawner = yield* recordSpawner()

      const error = yield* runCli(['-s', 'prod']).pipe(
        Effect.provide(layerStageCliTest(spawner, treeDotEnv)),
        Effect.flip,
      )

      assert.instanceOf(error, StageKindError)
      assert.include(CliError.getUserMessage(error), 'deploys to AWS')
      assert.include(CliError.getUserMessage(error), 'make app-deploy')
      assert.deepStrictEqual(yield* spawner.calls, [])
    }),
  )
})
