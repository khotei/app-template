import { Effect, type Types } from 'effect'

import { type LlmUsageLimit, LlmUsageLimitReachedError } from '#usage/domain/llm-usage-limit.model'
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
}
