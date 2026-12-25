import { assert, describe, it } from '@effect/vitest'
import { Effect, FileSystem } from 'effect'
import { CliError, Command } from 'effect/cli'

import { refreshLlmPrice } from '#scripts/llm-price/refresh-llm-price.command'
import { AppEnvMissingError } from '#scripts/scripts-app-env'
import { layerCliTest } from '#testing/cli.test-layer'
import { recordSpawner } from '#testing/spawner.test-fake'

/** A stub of the file system: a tree whose every file is empty but `.alchemy/app.env`, missing. */
const NoAppEnvTest = FileSystem.layerNoop({
  readFileString: (path) =>
    path === '.alchemy/app.env' ? FileSystem.makeNoop({}).readFileString(path) : Effect.succeed(''),
})

const runCli = Command.runWith(refreshLlmPrice, { version: '0.0.0' })

describe('refresh-llm-price', () => {
  it.effect('refuses a tree with no .alchemy/app.env, naming make app-start', () =>
    Effect.gen(function* () {
      const spawner = yield* recordSpawner()

      const error = yield* runCli([]).pipe(
        Effect.provide([spawner.layer, layerCliTest(NoAppEnvTest)]),
        Effect.flip,
      )

      assert.instanceOf(error, AppEnvMissingError)
      assert.include(CliError.getUserMessage(error), 'make app-start')
    }),
  )
})
