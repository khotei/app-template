import { Schema } from 'effect'

import { Nanousd, NonNegativeInt } from '#usage/domain/llm-usage/llm-usage.util'

/** The totals of the usages a read selects, zero of each where it selects none. */
export class LlmUsageTotals extends Schema.Class<LlmUsageTotals>('LlmUsageTotals')({
  cacheReadTokens: NonNegativeInt,
  cacheWriteTokens: NonNegativeInt,
  calls: NonNegativeInt,
  costNanousd: Nanousd,
  inputTokens: NonNegativeInt,
  outputTokens: NonNegativeInt,
}) {}

export type LlmUsageTotalsFields = Schema.Struct.Type<typeof LlmUsageTotals.fields>
