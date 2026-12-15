import { BigDecimal, DateTime, Schema, SchemaTransformation } from 'effect'

import { Nanousd, NonNegativeInt } from '#usage/domain/llm-usage.util'

/** The totals of the usages a read selects, zero of each where it selects none. */
export class LlmUsageTotals extends Schema.Class<LlmUsageTotals>('LlmUsageTotals')({
  calls: NonNegativeInt,
  inputTokens: NonNegativeInt,
  outputTokens: NonNegativeInt,
  cacheReadTokens: NonNegativeInt,
  cacheWriteTokens: NonNegativeInt,
  costNanousd: Nanousd,
}) {}

/** The most a spend may reach before an ask is refused, in billionths of a dollar. */
export const LlmUsageLimit = Nanousd.check(Schema.isGreaterThan(0)).pipe(
  Schema.brand('LlmUsageLimit'),
)
export type LlmUsageLimit = typeof LlmUsageLimit.Type

const nanousdPerUsd = BigDecimal.fromBigInt(1_000_000_000n)

/** A limit written in dollars (`"0.05"`), as the owner sets it, exact to the nanousd. */
export const LlmUsageLimitFromUsd = Schema.BigDecimalFromString.pipe(
  Schema.decodeTo(
    LlmUsageLimit,
    SchemaTransformation.transform({
      decode: (usd) => BigDecimal.toNumberUnsafe(BigDecimal.multiply(usd, nanousdPerUsd)),
      encode: (nanousd) => BigDecimal.make(BigInt(nanousd), 9),
    }),
  ),
)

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
