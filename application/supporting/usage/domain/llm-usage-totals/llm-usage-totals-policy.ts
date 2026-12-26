import { Result } from 'effect'

import {
  type LlmUsageBudget,
  LlmUsageGlobalBudgetReachedError,
} from '#usage/domain/llm-usage-budget/llm-usage-budget.model'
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
  static readonly ensureBelowLimit = (
    totals: Pick<LlmUsageTotals, 'costNanousd'>,
    {
      limit,
      period,
    }: {
      readonly limit: LlmUsageLimit
      readonly period: Pick<LlmUsagePeriod, 'endsAt'>
    },
  ): Result.Result<void, LlmUsageLimitReachedError> =>
    totals.costNanousd >= limit
      ? Result.fail(new LlmUsageLimitReachedError({ renewsAt: period.endsAt }))
      : Result.void

  /**
   * A new call takes every user's spend below `budget`; one at it or past it is
   * `LlmUsageGlobalBudgetReachedError`, renewing at the end of the `term` it was spent in.
   */
  static readonly ensureBelowBudget = (
    totals: Pick<LlmUsageTotals, 'costNanousd'>,
    {
      budget,
      term,
    }: {
      readonly budget: LlmUsageBudget
      readonly term: Pick<LlmUsageGlobalBudgetTerm, 'endsAt'>
    },
  ): Result.Result<void, LlmUsageGlobalBudgetReachedError> =>
    totals.costNanousd >= budget
      ? Result.fail(new LlmUsageGlobalBudgetReachedError({ renewsAt: term.endsAt }))
      : Result.void
}
