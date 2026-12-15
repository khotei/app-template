import { assert, describe, it } from '@effect/vitest'
import { Config, ConfigProvider, Effect, Layer, Option } from 'effect'

import { UserLlmUsageAllowance } from '#usage/services/user-llm-usage-allowance'

/** The allowance `layerFromConfig` gives over the environment `env`. */
const readAllowance = (env: Record<string, string>) => {
  const allowanceFromEnv = UserLlmUsageAllowance.layerFromConfig.pipe(
    Layer.provide(ConfigProvider.layer(ConfigProvider.fromUnknown(env))),
  )
  return Effect.gen(function* () {
    return yield* UserLlmUsageAllowance
  }).pipe(Effect.provide(allowanceFromEnv))
}

describe('UserLlmUsageAllowance.layerFromConfig', () => {
  it.effect.each([
    { name: 'unset', env: {} },
    { name: 'off', env: { USER_ALLOWANCE_ENABLED: 'false', USER_ALLOWANCE_USD: 'abc' } },
  ])('gives none while the toggle is $name, reading no dollars', ({ env }) =>
    Effect.gen(function* () {
      const allowance = yield* readAllowance(env)

      assert.deepStrictEqual(allowance, Option.none())
    }),
  )

  it.effect('gives the dollars the owner sets, in nanousd, once enabled', () =>
    Effect.gen(function* () {
      const allowance = yield* readAllowance({
        USER_ALLOWANCE_ENABLED: 'true',
        USER_ALLOWANCE_USD: '0.05',
      })

      assert.deepStrictEqual(allowance, Option.some(50_000_000))
    }),
  )

  it.effect.each([
    { name: 'enabled without the dollars', env: { USER_ALLOWANCE_ENABLED: 'true' } },
    {
      name: 'on a toggle neither true nor false',
      env: { USER_ALLOWANCE_ENABLED: 'yes', USER_ALLOWANCE_USD: '5' },
    },
  ])('fails $name', ({ env }) =>
    Effect.gen(function* () {
      const error = yield* readAllowance(env).pipe(Effect.flip)

      assert.instanceOf(error, Config.ConfigError)
    }),
  )
})
