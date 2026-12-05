import { assert, describe, it } from '@effect/vitest'
import { ConfigProvider, Effect } from 'effect'

import { logLevel } from '#kernel/config/config'

describe('config', () => {
  it.effect('applies the defaults', () =>
    Effect.gen(function* () {
      assert.strictEqual(yield* logLevel, 'Info')
    }).pipe(Effect.provide(ConfigProvider.layer(ConfigProvider.fromUnknown({})))),
  )
})
