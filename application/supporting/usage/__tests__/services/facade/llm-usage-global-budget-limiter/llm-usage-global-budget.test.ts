import { assert, describe, it } from '@effect/vitest'
import { Config, ConfigProvider, Effect, Layer, Option } from 'effect'

import { issuePathsOf } from '@app-template/packages/testing'

import { LlmUsageGlobalBudget } from '#usage/services/facade/llm-usage-global-budget-limiter/llm-usage-global-budget'

/** The budget `layerFromConfig` gives over the environment `env`. */
const readBudget = (env: Record<string, string>) => {
  const budgetFromEnv = LlmUsageGlobalBudget.layerFromConfig.pipe(
    Layer.provide(ConfigProvider.layer(ConfigProvider.fromUnknown(env))),
  )
  return Effect.gen(function* () {
    return yield* LlmUsageGlobalBudget
  }).pipe(Effect.provide(budgetFromEnv))
}

describe('LlmUsageGlobalBudget.layerFromConfig', () => {
  it.effect.each([
    { env: {}, name: 'unset' },
    {
      env: { GLOBAL_BUDGET_PER_DAY_ENABLED: 'false', GLOBAL_BUDGET_PER_DAY_USD: 'abc' },
      name: 'off',
    },
  ])('gives none while the toggle is $name, reading no dollars', ({ env }) =>
    Effect.gen(function* () {
      const budget = yield* readBudget(env)

      assert.deepStrictEqual(budget, Option.none())
    }),
  )

  it.effect('gives the dollars the owner sets, in nanousd, once enabled', () =>
    Effect.gen(function* () {
      const budget = yield* readBudget({
        GLOBAL_BUDGET_PER_DAY_ENABLED: 'true',
        GLOBAL_BUDGET_PER_DAY_USD: '5',
      })

      assert.deepStrictEqual(budget, Option.some(5_000_000_000))
    }),
  )

  it.effect.each([
    {
      env: { GLOBAL_BUDGET_PER_DAY_ENABLED: 'true' },
      name: 'enabled without the dollars',
      paths: [['GLOBAL_BUDGET_PER_DAY_ENABLED'], ['GLOBAL_BUDGET_PER_DAY_USD']],
    },
    {
      env: { GLOBAL_BUDGET_PER_DAY_ENABLED: 'yes', GLOBAL_BUDGET_PER_DAY_USD: '5' },
      name: 'on a toggle neither true nor false',
      paths: [['GLOBAL_BUDGET_PER_DAY_ENABLED'], ['GLOBAL_BUDGET_PER_DAY_ENABLED']],
    },
  ])('fails $name', ({ env, paths }) =>
    Effect.gen(function* () {
      const error = yield* readBudget(env).pipe(Effect.flip)

      assert.instanceOf(error, Config.ConfigError)
      assert.deepStrictEqual(issuePathsOf(error.cause), paths)
    }),
  )
})
