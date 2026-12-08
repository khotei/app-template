import { assert, describe, it } from '@effect/vitest'
import { ConfigProvider, Effect } from 'effect'

import { databaseUrl, logLevel } from '#kernel/config/config'

describe('config', () => {
  it.effect('applies the defaults', () =>
    Effect.gen(function* () {
      assert.strictEqual(yield* logLevel, 'Info')
    }).pipe(Effect.provide(ConfigProvider.layer(ConfigProvider.fromUnknown({})))),
  )

  it.effect('reads the log level the environment names', () =>
    Effect.gen(function* () {
      assert.strictEqual(yield* logLevel, 'Debug')
    }).pipe(
      Effect.provide(ConfigProvider.layer(ConfigProvider.fromUnknown({ LOG_LEVEL: 'Debug' }))),
    ),
  )
})

describe('appEnv settings', () => {
  it.effect('fails a missing setting of the stack with the command that writes it', () =>
    Effect.gen(function* () {
      const error = yield* Effect.flip(databaseUrl)

      assert.include(error.message, 'DATABASE_URL')
      assert.include(error.message, 'make app-start MODE=local')
    }).pipe(Effect.provide(ConfigProvider.layer(ConfigProvider.fromUnknown({})))),
  )
})
