import { Effect, Option, type Types } from 'effect'

import type { LlmUsagePeriod } from '#usage/domain/llm-usage-period.model'
import {
  type LlmUsageLimit,
  LlmUsageLimitReachedError,
  type LlmUsageTotals,
} from '#usage/domain/llm-usage-totals.model'

/** The checks a spend passes before a new call. */
export class LlmUsageTotalsPolicy {
  /**
   * A new call takes a spend below `limit`, none bounding nothing; one at it or past it is
   * `LlmUsageLimitReachedError`, renewing at the end of the `period` it was spent in.
   */
  static readonly ensureBelow = Effect.fnUntraced(function* (
    totals: Types.Simplify<Pick<LlmUsageTotals, 'costNanousd'>>,
    {
      limit,
      period,
    }: {
      readonly limit: Option.Option<LlmUsageLimit>
      readonly period: Types.Simplify<Pick<LlmUsagePeriod, 'endsAt'>>
    },
  ) {
    if (Option.exists(limit, (nanousd) => totals.costNanousd >= nanousd)) {
      return yield* new LlmUsageLimitReachedError({ renewsAt: period.endsAt })
    }
  })
}
