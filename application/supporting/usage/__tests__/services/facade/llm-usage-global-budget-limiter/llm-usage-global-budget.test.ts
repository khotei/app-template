import { assert, describe, it } from '@effect/vitest'
import { ConfigProvider, Effect, Layer, Option } from 'effect'

import { LlmUsageGlobalBudget } from '#usage/services/facade/llm-usage-global-budget-limiter/llm-usage-global-budget'

describe('LlmUsageGlobalBudget.layerFromConfig', () => {
  it.effect.each([
    {
      budget: Option.some(5_000_000_000),
      enabled: 'true',
      name: 'the dollars set, in nanousd, once enabled',
    },
    { budget: Option.none(), enabled: 'false', name: 'none of the dollars set while off' },
  ])('gives $name', ({ budget, enabled }) => {
    const env = { GLOBAL_BUDGET_PER_DAY_ENABLED: enabled, GLOBAL_BUDGET_PER_DAY_USD: '5' }
    return Effect.gen(function* () {
      const read = yield* LlmUsageGlobalBudget

      assert.deepStrictEqual(read, budget)
    }).pipe(
      Effect.provide(
        LlmUsageGlobalBudget.layerFromConfig.pipe(
          Layer.provide(ConfigProvider.layer(ConfigProvider.fromUnknown(env))),
        ),
      ),
    )
  })
})
