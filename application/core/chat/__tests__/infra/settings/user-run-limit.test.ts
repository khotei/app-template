import { assert, describe, it } from '@effect/vitest'
import { ConfigProvider, Effect, Layer, Option } from 'effect'

import { UserRunLimit } from '#chat/infra/settings/user-run-limit'

describe('UserRunLimit.layerFromConfig', () => {
  it.effect.each([
    { enabled: 'true', limit: Option.some(1), name: 'the count set, once enabled' },
    { enabled: 'false', limit: Option.none(), name: 'none of the count set while off' },
  ])('gives $name', ({ enabled, limit }) => {
    const env = { USER_ACTIVE_RUNS_LIMIT: '1', USER_ACTIVE_RUNS_LIMIT_ENABLED: enabled }
    return Effect.gen(function* () {
      const read = yield* UserRunLimit

      assert.deepStrictEqual(read, limit)
    }).pipe(
      Effect.provide(
        UserRunLimit.layerFromConfig.pipe(
          Layer.provide(ConfigProvider.layer(ConfigProvider.fromUnknown(env))),
        ),
      ),
    )
  })
})
