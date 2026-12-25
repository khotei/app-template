import { assert, describe, it } from '@effect/vitest'
import { Effect } from 'effect'
import { CliError, Command } from 'effect/cli'

import { refreshLlmPrice } from '#scripts/llm-price/refresh-llm-price.command'
import { AppEnvMissingError } from '#scripts/scripts-app-env'
import { layerCliTest, NoDotEnvTest } from '#testing/cli.test-layer'
import { recordSpawner } from '#testing/spawner.test-fake'

const runCli = Command.runWith(refreshLlmPrice, { version: '0.0.0' })

describe('refresh-llm-price', () => {
  it.effect('refuses a tree with no .alchemy/app.env, naming make app-start', () =>
    Effect.gen(function* () {
      const spawner = yield* recordSpawner()

      const error = yield* runCli([]).pipe(
        Effect.provide([spawner.layer, layerCliTest(NoDotEnvTest)]),
        Effect.flip,
      )

      assert.instanceOf(error, AppEnvMissingError)
      assert.include(CliError.getUserMessage(error), 'make app-start')
    }),
  )
})
