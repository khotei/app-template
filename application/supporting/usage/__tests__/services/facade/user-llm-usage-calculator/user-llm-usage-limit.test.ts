import { assert, describe, it } from '@effect/vitest'
import { Config, ConfigProvider, Effect, Layer, Option } from 'effect'

import { UserLlmUsageLimit } from '#usage/services/facade/user-llm-usage-calculator/user-llm-usage-limit'

/** The limit `layerFromConfig` gives over the environment `env`. */
const readLimit = (env: Record<string, string>) => {
  const limitFromEnv = UserLlmUsageLimit.layerFromConfig.pipe(
    Layer.provide(ConfigProvider.layer(ConfigProvider.fromUnknown(env))),
  )
  return Effect.gen(function* () {
    return yield* UserLlmUsageLimit
  }).pipe(Effect.provide(limitFromEnv))
}

describe('UserLlmUsageLimit.layerFromConfig', () => {
  it.effect.each([
    { name: 'unset', env: {} },
    { name: 'off', env: { USER_SPEND_LIMIT_ENABLED: 'false', USER_SPEND_LIMIT_USD: 'abc' } },
  ])('gives none while the toggle is $name, reading no dollars', ({ env }) =>
    Effect.gen(function* () {
      const limit = yield* readLimit(env)

      assert.deepStrictEqual(limit, Option.none())
    }),
  )

  it.effect('gives the dollars the owner sets, in nanousd, once enabled', () =>
    Effect.gen(function* () {
      const limit = yield* readLimit({
        USER_SPEND_LIMIT_ENABLED: 'true',
        USER_SPEND_LIMIT_USD: '0.05',
      })

      assert.deepStrictEqual(limit, Option.some(50_000_000))
    }),
  )

  it.effect.each([
    { name: 'enabled without the dollars', env: { USER_SPEND_LIMIT_ENABLED: 'true' } },
    {
      name: 'on a toggle neither true nor false',
      env: { USER_SPEND_LIMIT_ENABLED: 'yes', USER_SPEND_LIMIT_USD: '5' },
    },
  ])('fails $name', ({ env }) =>
    Effect.gen(function* () {
      const error = yield* readLimit(env).pipe(Effect.flip)

      assert.instanceOf(error, Config.ConfigError)
    }),
  )
})
