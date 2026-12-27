import { assert, describe, it } from '@effect/vitest'
import { DateTime, Effect } from 'effect'

import { assertSchemaEquals } from '@app-template/packages/testing'

import { oneUsd, oneUsdBudget } from '#testing/usage/llm-usage.test-fixture'
import { LlmUsageGlobalBudgetReachedError } from '#usage/domain/llm-usage-budget/llm-usage-budget.model'
import { LlmUsageLimitReachedError } from '#usage/domain/llm-usage-limit/llm-usage-limit.model'
import { LlmUsageTotalsPolicy } from '#usage/domain/llm-usage-totals/llm-usage-totals-policy'

const period = { endsAt: DateTime.makeUnsafe('2026-12-16T10:00:00.000Z') }

describe('LlmUsageTotalsPolicy.ensureBelowLimit', () => {
  it.effect('passes a spend a nanousd under the limit', () =>
    Effect.gen(function* () {
      const passed = yield* LlmUsageTotalsPolicy.ensureBelowLimit(
        { costNanousd: 999_999_999 },
        { limit: oneUsd, period },
      )

      assert.isUndefined(passed)
    }),
  )

  it.effect.each([
    { costNanousd: 1_000_000_000, name: 'a spend at the limit' },
    { costNanousd: 1_020_000_000, name: 'a spend past it' },
  ])("fails $name, renewing at the period's end", ({ costNanousd }) =>
    Effect.gen(function* () {
      const error = yield* LlmUsageTotalsPolicy.ensureBelowLimit(
        { costNanousd },
        { limit: oneUsd, period },
      ).pipe(Effect.flip)

      assertSchemaEquals(
        LlmUsageLimitReachedError,
        error,
        new LlmUsageLimitReachedError({ renewsAt: period.endsAt }),
      )
    }),
  )
})

describe('LlmUsageTotalsPolicy.ensureBelowBudget', () => {
  const term = { endsAt: DateTime.makeUnsafe('2026-12-17T00:00:00.000Z') }

  it.effect('passes a spend a nanousd under the budget', () =>
    Effect.gen(function* () {
      const passed = yield* LlmUsageTotalsPolicy.ensureBelowBudget(
        { costNanousd: 999_999_999 },
        { budget: oneUsdBudget, term },
      )

      assert.isUndefined(passed)
    }),
  )

  it.effect.each([
    { costNanousd: 1_000_000_000, name: 'a spend at the budget' },
    { costNanousd: 1_020_000_000, name: 'a spend past it' },
  ])("fails $name, renewing at the term's end", ({ costNanousd }) =>
    Effect.gen(function* () {
      const error = yield* LlmUsageTotalsPolicy.ensureBelowBudget(
        { costNanousd },
        { budget: oneUsdBudget, term },
      ).pipe(Effect.flip)

      assertSchemaEquals(
        LlmUsageGlobalBudgetReachedError,
        error,
        new LlmUsageGlobalBudgetReachedError({ renewsAt: term.endsAt }),
      )
    }),
  )
})
