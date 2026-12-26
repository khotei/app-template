import { Schema } from 'effect'

/**
 * A user's window of spend: it opens at the first usage billed while none is open and ends 24
 * hours later; every usage billed in it is counted against the limit.
 */
export class LlmUsagePeriod extends Schema.Class<LlmUsagePeriod, { readonly brand: unique symbol }>(
  'LlmUsagePeriod',
)({
  endsAt: Schema.DateTimeUtc,
  startedAt: Schema.DateTimeUtc,
}) {}
