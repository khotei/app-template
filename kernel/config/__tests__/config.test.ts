import { assert, describe, it } from '@effect/vitest'
import { ConfigProvider, Effect, Option } from 'effect'

import { logLevel, namedLogLevel } from '#kernel/config/config'

describe('config', () => {
  it.effect('applies the defaults', () =>
    Effect.gen(function* () {
      assert.strictEqual(yield* logLevel, 'Info')
      assert.isTrue(Option.isNone(yield* namedLogLevel))
    }).pipe(Effect.provide(ConfigProvider.layer(ConfigProvider.fromUnknown({})))),
  )

  it.effect('reads the log level the environment names', () =>
    Effect.gen(function* () {
      assert.strictEqual(yield* logLevel, 'Debug')
      assert.deepStrictEqual(yield* namedLogLevel, Option.some('Debug'))
    }).pipe(
      Effect.provide(ConfigProvider.layer(ConfigProvider.fromUnknown({ LOG_LEVEL: 'Debug' }))),
    ),
  )
})
