import { DateTime, Schema } from 'effect'

import { Nanousd, NanousdFromUsd } from '#usage/domain/llm-usage/llm-usage.util'

/**
 * The most a user's spend may reach in a period before an ask is refused, in billionths of a
 * dollar.
 */
export const LlmUsageLimit = Nanousd.check(Schema.isGreaterThan(0)).pipe(
  Schema.brand('LlmUsageLimit'),
)
export type LlmUsageLimit = typeof LlmUsageLimit.Type

/** A limit written in dollars (`"0.05"`), as the owner sets it, exact to the nanousd. */
export const LlmUsageLimitFromUsd = NanousdFromUsd.pipe(Schema.decodeTo(LlmUsageLimit))

/** An ask refused: the user's spend in their period reached their limit, until `renewsAt`. */
export class LlmUsageLimitReachedError extends Schema.TaggedError<LlmUsageLimitReachedError>()(
  'LlmUsageLimitReachedError',
  { renewsAt: Schema.DateTimeUtc },
  { httpApiStatus: 429 },
) {
  override get message() {
    return `the user's spend reached their limit until ${DateTime.formatIso(this.renewsAt)}`
  }
}
