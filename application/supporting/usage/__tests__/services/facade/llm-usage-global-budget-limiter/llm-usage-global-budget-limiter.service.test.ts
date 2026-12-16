import { assert, describe, it } from '@effect/vitest'
import { Array as Arr, Effect, Layer, Option, Ref } from 'effect'

import { epoch } from '@app-template/packages/testing'

import { LlmUsageLimit } from '#usage/domain/llm-usage-limit.model'
import { LlmUsageTotals } from '#usage/domain/llm-usage-totals/llm-usage-totals.model'
import { LlmUsageGlobalBudget } from '#usage/services/facade/llm-usage-global-budget-limiter/llm-usage-global-budget'
import { LlmUsageGlobalBudgetLimiter } from '#usage/services/facade/llm-usage-global-budget-limiter/llm-usage-global-budget-limiter.service'
import {
  LlmUsageStore,
  type LlmUsageWhere,
} from '#usage/services/llm-usage/llm-usage-store.service'

/** One dollar, in nanousd. */
const oneUsd = LlmUsageLimit.make(1_000_000_000)

/** The service over a store that implements only what the case gives, and the case's budget. */
const llmUsageGlobalBudgetLimiterOver = (
  usages: Layer.PartialEffectful<LlmUsageStore['Service']>,
  budget: Option.Option<LlmUsageLimit>,
) =>
  LlmUsageGlobalBudgetLimiter.layerNoDeps.pipe(
    Layer.provide([Layer.mock(LlmUsageStore, usages), Layer.succeed(LlmUsageGlobalBudget, budget)]),
  )

describe('LlmUsageGlobalBudgetLimiter', () => {
  describe('ensureBelowBudget', () => {
    // The store's mock implements nothing, so a read would die.
    it.effect('under no budget passes, reading no usage', () =>
      Effect.gen(function* () {
        const budgets = yield* LlmUsageGlobalBudgetLimiter

        yield* budgets.ensureBelowBudget()
      }).pipe(Effect.provide(llmUsageGlobalBudgetLimiterOver({}, Option.none()))),
    )

    it.effect("totals every user's usages created since the term's start", () => {
      const wheres = Ref.makeUnsafe<ReadonlyArray<LlmUsageWhere>>([])
      return Effect.gen(function* () {
        const budgets = yield* LlmUsageGlobalBudgetLimiter

        yield* budgets.ensureBelowBudget()

        assert.deepStrictEqual(yield* Ref.get(wheres), [{ createdAt: { from: epoch } }])
      }).pipe(
        Effect.provide(
          llmUsageGlobalBudgetLimiterOver(
            {
              aggregate: (where) =>
                Ref.update(wheres, (all) => Arr.append(all, where)).pipe(
                  Effect.as(
                    new LlmUsageTotals({
                      calls: 0,
                      inputTokens: 0,
                      outputTokens: 0,
                      cacheReadTokens: 0,
                      cacheWriteTokens: 0,
                      costNanousd: 0,
                    }),
                  ),
                ),
            },
            Option.some(oneUsd),
          ),
        ),
      )
    })
  })
})
