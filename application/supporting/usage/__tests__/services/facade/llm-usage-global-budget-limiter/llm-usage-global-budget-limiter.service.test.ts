import { assert, describe, it } from '@effect/vitest'
import { Array as Arr, DateTime, Effect, Layer, Option, Ref } from 'effect'

import { assertSchemaEquals, epoch } from '@app-template/packages/testing'

import type { LlmUsageEntitySelectWhere } from '#usage/data/llm-usage.entity'
import { LlmUsageRepository } from '#usage/data/llm-usage.repository'
import { LlmUsageGlobalBudgetReachedError } from '#usage/domain/llm-usage-global-budget/llm-usage-global-budget.model'
import { LlmUsageLimit } from '#usage/domain/llm-usage-limit/llm-usage-limit.model'
import { LlmUsageGlobalBudget } from '#usage/services/facade/llm-usage-global-budget-limiter/llm-usage-global-budget'
import { LlmUsageGlobalBudgetLimiter } from '#usage/services/facade/llm-usage-global-budget-limiter/llm-usage-global-budget-limiter.service'
import { LlmUsageStore } from '#usage/services/llm-usage/llm-usage-store.service'

/** One dollar, in nanousd. */
const oneUsd = LlmUsageLimit.make(1_000_000_000)

/** The totals of no usage. */
const noTotals = {
  cacheReadTokens: 0,
  cacheWriteTokens: 0,
  calls: 0,
  costNanousd: 0,
  inputTokens: 0,
  outputTokens: 0,
}

/** The service over the store, a repository implementing only what the case gives, and a budget. */
const llmUsageGlobalBudgetLimiterOver = (
  usages: Layer.PartialEffectful<LlmUsageRepository['Service']>,
  budget: Option.Option<LlmUsageLimit>,
) =>
  LlmUsageGlobalBudgetLimiter.layerNoDeps.pipe(
    Layer.provide(LlmUsageStore.layerNoDeps),
    Layer.provide([
      Layer.mock(LlmUsageRepository, usages),
      Layer.succeed(LlmUsageGlobalBudget, budget),
    ]),
  )

describe('LlmUsageGlobalBudgetLimiter', () => {
  describe('ensureBelowBudget', () => {
    // The repository's mock implements nothing, so a read would die.
    it.effect('under no budget passes, reading no usage', () =>
      Effect.gen(function* () {
        const budgets = yield* LlmUsageGlobalBudgetLimiter

        yield* budgets.ensureBelowBudget()
      }).pipe(Effect.provide(llmUsageGlobalBudgetLimiterOver({}, Option.none()))),
    )

    it.effect("totals every user's usages created since the term's start", () => {
      const wheres = Ref.makeUnsafe<ReadonlyArray<LlmUsageEntitySelectWhere>>([])
      return Effect.gen(function* () {
        const budgets = yield* LlmUsageGlobalBudgetLimiter

        yield* budgets.ensureBelowBudget()

        assert.deepStrictEqual(yield* Ref.get(wheres), [
          { createdAt: { gte: DateTime.toDateUtc(epoch) } },
        ])
      }).pipe(
        Effect.provide(
          llmUsageGlobalBudgetLimiterOver(
            {
              sum: (where) =>
                Ref.update(wheres, (all) => Arr.append(all, where)).pipe(Effect.as(noTotals)),
            },
            Option.some(oneUsd),
          ),
        ),
      )
    })

    it.effect("of a spend at the budget fails, renewing at the term's end", () =>
      Effect.gen(function* () {
        const budgets = yield* LlmUsageGlobalBudgetLimiter

        const error = yield* budgets.ensureBelowBudget().pipe(Effect.flip)

        assertSchemaEquals(
          LlmUsageGlobalBudgetReachedError,
          error,
          new LlmUsageGlobalBudgetReachedError({
            renewsAt: DateTime.makeUnsafe('1970-01-02T00:00:00.000Z'),
          }),
        )
      }).pipe(
        Effect.provide(
          llmUsageGlobalBudgetLimiterOver(
            { sum: () => Effect.succeed({ ...noTotals, costNanousd: 1_000_000_000 }) },
            Option.some(oneUsd),
          ),
        ),
      ),
    )
  })
})
