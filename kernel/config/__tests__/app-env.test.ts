import { assert, describe, it } from '@effect/vitest'
import { ConfigProvider, Effect } from 'effect'

import { AppEnv } from '#kernel/config/app-env'

describe('AppEnv', () => {
  it.effect('fails a missing setting of the stack with the command that writes it', () =>
    Effect.gen(function* () {
      const error = yield* Effect.flip(AppEnv.DATABASE_URL.config)

      assert.include(error.message, 'DATABASE_URL')
      assert.include(error.message, 'make app-start MODE=local')
    }).pipe(Effect.provide(ConfigProvider.layer(ConfigProvider.fromUnknown({})))),
  )
})
