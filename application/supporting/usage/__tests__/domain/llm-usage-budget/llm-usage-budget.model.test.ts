import { assert, describe, it } from '@effect/vitest'
import { Effect, Schema } from 'effect'

import { LlmUsageBudgetFromUsd } from '#usage/domain/llm-usage-budget/llm-usage-budget.model'

describe('LlmUsageBudgetFromUsd', () => {
  it.effect('takes one nanousd, the least a budget allows', () =>
    Effect.gen(function* () {
      const budget = yield* Schema.decodeUnknownEffect(LlmUsageBudgetFromUsd)('0.000000001')

      assert.strictEqual(budget, 1)
    }),
  )

  it.effect('refuses a budget of zero dollars, which would refuse every ask', () =>
    Effect.gen(function* () {
      const error = yield* Schema.decodeUnknownEffect(LlmUsageBudgetFromUsd)('0').pipe(Effect.flip)

      assert.instanceOf(error, Schema.SchemaError)
      assert.strictEqual(error.message, 'Expected a value greater than 0')
    }),
  )
})
