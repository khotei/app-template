import { assert, describe, it } from '@effect/vitest'
import { Array as Arr, DateTime, Effect, Layer, Option, Ref } from 'effect'

import { assertSchemaEquals, epoch } from '@app-template/packages/testing'

import { noTotals, oneUsd } from '#testing/usage/llm-usage.test-fixture'
import { LlmUsageRepository, type LlmUsageSumWhere } from '#usage/data/llm-usage.repository'
import { LlmUsageGlobalBudgetReachedError } from '#usage/domain/llm-usage-global-budget/llm-usage-global-budget.model'
import type { LlmUsageLimit } from '#usage/domain/llm-usage-limit/llm-usage-limit.model'
import { LlmUsageTotals } from '#usage/domain/llm-usage-totals/llm-usage-totals.model'
import { LlmUsageGlobalBudget } from '#usage/services/facade/llm-usage-global-budget-limiter/llm-usage-global-budget'
import { LlmUsageGlobalBudgetLimiter } from '#usage/services/facade/llm-usage-global-budget-limiter/llm-usage-global-budget-limiter.service'

const llmUsageGlobalBudgetLimiterOver = (
  usages: Layer.PartialEffectful<LlmUsageRepository['Service']>,
  budget: Option.Option<LlmUsageLimit>,
) =>
  LlmUsageGlobalBudgetLimiter.layerNoDeps.pipe(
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
      const wheres = Ref.makeUnsafe<ReadonlyArray<LlmUsageSumWhere>>([])
      return Effect.gen(function* () {
        const budgets = yield* LlmUsageGlobalBudgetLimiter

        yield* budgets.ensureBelowBudget()

        assert.deepStrictEqual(yield* Ref.get(wheres), [{ createdAt: { from: epoch } }])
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
            {
              sum: () =>
                Effect.succeed(new LlmUsageTotals({ ...noTotals, costNanousd: 1_000_000_000 })),
            },
            Option.some(oneUsd),
          ),
        ),
      ),
    )
  })
})
