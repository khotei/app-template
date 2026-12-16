import { Schema } from 'effect'

import { Nanousd } from '#usage/domain/llm-usage.util'
import { LlmUsageLimit } from '#usage/domain/llm-usage-limit.model'
import { LlmUsagePeriod } from '#usage/domain/llm-usage-period/llm-usage-period.model'
import { LlmUsageTotals } from '#usage/domain/llm-usage-totals/llm-usage-totals.model'

/**
 * What a user spent in their current period: the totals of its usages, the spend capped at the
 * limit, so a user past it reads the limit, and the limit, none while it is off. The period's
 * end is when it renews.
 */
export class UserLlmUsage extends Schema.Class<UserLlmUsage>('UserLlmUsage')({
  period: LlmUsagePeriod,
  totals: LlmUsageTotals,
  spentNanousd: Nanousd,
  limit: Schema.OptionFromNullOr(LlmUsageLimit),
}) {}
