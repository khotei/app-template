import { Number as Num, Option } from 'effect'

import type { LlmUsageLimit } from '#usage/domain/llm-usage-limit/llm-usage-limit.model'
import type { LlmUsagePeriod } from '#usage/domain/llm-usage-period/llm-usage-period.model'
import type { LlmUsageTotals } from '#usage/domain/llm-usage-totals/llm-usage-totals.model'
import { UserLlmUsage } from '#usage/domain/user-llm-usage/user-llm-usage.model'

/** What a period's totals and the limit say of a user's usage. */
export class UserLlmUsageState {
  /**
   * The user's usage of `period`: the spend capped at `limit`, so a user past it reads the limit,
   * the totals as they came.
   */
  static readonly build = (
    totals: LlmUsageTotals,
    {
      period,
      limit,
    }: {
      readonly period: LlmUsagePeriod
      readonly limit: Option.Option<LlmUsageLimit>
    },
  ): UserLlmUsage =>
    new UserLlmUsage({
      limit,
      period,
      spentNanousd: Option.match(limit, {
        onNone: () => totals.costNanousd,
        onSome: (most) => Num.min(totals.costNanousd, most),
      }),
      totals,
    })
}
