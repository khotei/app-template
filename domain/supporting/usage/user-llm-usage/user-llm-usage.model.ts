import { Schema } from 'effect'

import { LlmUsageLimit } from '#usage/llm-usage-limit/llm-usage-limit.model'
import { LlmUsagePeriod } from '#usage/llm-usage-period/llm-usage-period.model'
import { LlmUsageTotals } from '#usage/llm-usage-totals/llm-usage-totals.model'
import { Nanousd } from '#usage/llm-usage/llm-usage.util'

/** What a user spent in their current period, and their limit; the period's end is the renewal. */
export class UserLlmUsage extends Schema.Class<UserLlmUsage, { readonly brand: unique symbol }>(
  'UserLlmUsage',
)({
  limit: Schema.OptionFromNullOr(LlmUsageLimit),
  period: LlmUsagePeriod,
  spentNanousd: Nanousd,
  totals: LlmUsageTotals,
}) {}
