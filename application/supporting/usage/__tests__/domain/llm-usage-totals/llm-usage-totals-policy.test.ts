import { assert, describe, it } from '@effect/vitest'
import { DateTime, Result } from 'effect'

import { assertSchemaEquals } from '@app-template/packages/testing'

import { oneUsd, oneUsdBudget } from '#testing/usage/llm-usage.test-fixture'
import { LlmUsageGlobalBudgetReachedError } from '#usage/domain/llm-usage-budget/llm-usage-budget.model'
import { LlmUsageLimitReachedError } from '#usage/domain/llm-usage-limit/llm-usage-limit.model'
import { LlmUsageTotalsPolicy } from '#usage/domain/llm-usage-totals/llm-usage-totals-policy'

const period = { endsAt: DateTime.makeUnsafe('2026-12-16T10:00:00.000Z') }

describe('LlmUsageTotalsPolicy.ensureBelowLimit', () => {
  it('passes a spend a nanousd under the limit', () => {
    const checked = LlmUsageTotalsPolicy.ensureBelowLimit(
      { costNanousd: 999_999_999 },
      { limit: oneUsd, period },
    )

    assert.deepStrictEqual(checked, Result.void)
  })

  it.each([
    { costNanousd: 1_000_000_000, name: 'a spend at the limit' },
    { costNanousd: 1_020_000_000, name: 'a spend past it' },
  ])("fails $name, renewing at the period's end", ({ costNanousd }) => {
    const checked = LlmUsageTotalsPolicy.ensureBelowLimit(
      { costNanousd },
      { limit: oneUsd, period },
    )

    assertSchemaEquals(
      LlmUsageLimitReachedError,
      Result.merge(checked),
      new LlmUsageLimitReachedError({ renewsAt: period.endsAt }),
    )
  })
})

describe('LlmUsageTotalsPolicy.ensureBelowBudget', () => {
  const term = { endsAt: DateTime.makeUnsafe('2026-12-17T00:00:00.000Z') }

  it('passes a spend a nanousd under the budget', () => {
    const checked = LlmUsageTotalsPolicy.ensureBelowBudget(
      { costNanousd: 999_999_999 },
      { budget: oneUsdBudget, term },
    )

    assert.deepStrictEqual(checked, Result.void)
  })

  it.each([
    { costNanousd: 1_000_000_000, name: 'a spend at the budget' },
    { costNanousd: 1_020_000_000, name: 'a spend past it' },
  ])("fails $name, renewing at the term's end", ({ costNanousd }) => {
    const checked = LlmUsageTotalsPolicy.ensureBelowBudget(
      { costNanousd },
      { budget: oneUsdBudget, term },
    )

    assertSchemaEquals(
      LlmUsageGlobalBudgetReachedError,
      Result.merge(checked),
      new LlmUsageGlobalBudgetReachedError({ renewsAt: term.endsAt }),
    )
  })
})
