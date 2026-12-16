import { Effect, type Types } from 'effect'

import { LlmUsageGlobalBudgetReachedError } from '#usage/domain/llm-usage-global-budget/llm-usage-global-budget.model'
import type { LlmUsageGlobalBudgetTerm } from '#usage/domain/llm-usage-global-budget-term/llm-usage-global-budget-term.model'
import {
  type LlmUsageLimit,
  LlmUsageLimitReachedError,
} from '#usage/domain/llm-usage-limit/llm-usage-limit.model'
import type { LlmUsagePeriod } from '#usage/domain/llm-usage-period/llm-usage-period.model'
import type { LlmUsageTotals } from '#usage/domain/llm-usage-totals/llm-usage-totals.model'

/** The checks a spend passes before a new call. */
export class LlmUsageTotalsPolicy {
  /**
   * A new call takes a spend below `limit`; one at it or past it is `LlmUsageLimitReachedError`,
   * renewing at the end of the `period` it was spent in.
   */
  static readonly ensureBelow = Effect.fnUntraced(function* (
    totals: Types.Simplify<Pick<LlmUsageTotals, 'costNanousd'>>,
    {
      limit,
      period,
    }: {
      readonly limit: LlmUsageLimit
      readonly period: Types.Simplify<Pick<LlmUsagePeriod, 'endsAt'>>
    },
  ) {
    if (totals.costNanousd >= limit) {
      return yield* new LlmUsageLimitReachedError({ renewsAt: period.endsAt })
    }
  })

  /**
   * A new call takes every user's spend below `budget`; one at it or past it is
   * `LlmUsageGlobalBudgetReachedError`, renewing at the end of the `term` it was spent in.
   */
  static readonly ensureBelowBudget = Effect.fnUntraced(function* (
    totals: Types.Simplify<Pick<LlmUsageTotals, 'costNanousd'>>,
    {
      budget,
      term,
    }: {
      readonly budget: LlmUsageLimit
      readonly term: Types.Simplify<Pick<LlmUsageGlobalBudgetTerm, 'endsAt'>>
    },
  ) {
    if (totals.costNanousd >= budget) {
      return yield* new LlmUsageGlobalBudgetReachedError({ renewsAt: term.endsAt })
    }
  })
}
