import { Schema } from 'effect'

/**
 * A user's window of spend: it opens at the first usage billed while none is open and ends 24
 * hours later; every usage billed in it is counted against the allowance.
 */
export class LlmUsagePeriod extends Schema.Class<LlmUsagePeriod>('LlmUsagePeriod')({
  startedAt: Schema.DateTimeUtc,
  endsAt: Schema.DateTimeUtc,
}) {}
