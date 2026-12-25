import { assert, describe, it } from '@effect/vitest'
import { ConfigProvider, Effect, Layer, Option } from 'effect'

import { UserLlmUsageLimit } from '#usage/services/facade/user-llm-usage-calculator/user-llm-usage-limit'

describe('UserLlmUsageLimit.layerFromConfig', () => {
  it.effect.each([
    {
      enabled: 'true',
      limit: Option.some(50_000_000),
      name: 'the dollars set, in nanousd, once enabled',
    },
    { enabled: 'false', limit: Option.none(), name: 'none of the dollars set while off' },
  ])('gives $name', ({ enabled, limit }) => {
    const env = { USER_SPEND_LIMIT_ENABLED: enabled, USER_SPEND_LIMIT_USD: '0.05' }
    return Effect.gen(function* () {
      const read = yield* UserLlmUsageLimit

      assert.deepStrictEqual(read, limit)
    }).pipe(
      Effect.provide(
        UserLlmUsageLimit.layerFromConfig.pipe(
          Layer.provide(ConfigProvider.layer(ConfigProvider.fromUnknown(env))),
        ),
      ),
    )
  })
})
