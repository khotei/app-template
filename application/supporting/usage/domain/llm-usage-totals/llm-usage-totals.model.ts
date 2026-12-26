import { Schema } from 'effect'

import { Nanousd } from '#usage/domain/llm-usage/llm-usage.util'

/** The totals of the usages a read selects, zero of each where it selects none. */
export class LlmUsageTotals extends Schema.Class<LlmUsageTotals, { readonly brand: unique symbol }>(
  'LlmUsageTotals',
)({
  cacheReadTokens: Schema.Natural,
  cacheWriteTokens: Schema.Natural,
  /** How many usages, each one billed request; named `calls` as `GET /usage` serves it. */
  calls: Schema.Natural,
  costNanousd: Nanousd,
  inputTokens: Schema.Natural,
  outputTokens: Schema.Natural,
}) {}
