import { assert, describe, it } from '@effect/vitest'
import { ConfigProvider, Effect } from 'effect'

import { logLevel } from '#kernel/config/config'

describe('logLevel', () => {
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
