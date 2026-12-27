import { DateTime, Schema } from 'effect'

import { Nanousd, NanousdFromUsd } from '#usage/domain/llm-usage/llm-usage.util'

/**
 * The most all users' spend together may reach in a term before an ask is refused, in billionths of
 * a dollar.
 */
export const LlmUsageBudget = Nanousd.check(Schema.isGreaterThan(0)).pipe(
  Schema.brand('LlmUsageBudget'),
)
export type LlmUsageBudget = typeof LlmUsageBudget.Type

/** A budget written in dollars (`"5"`), as the owner sets it, exact to the nanousd. */
export const LlmUsageBudgetFromUsd = NanousdFromUsd.pipe(Schema.decodeTo(LlmUsageBudget))

/** An ask refused: every user's spend in the term reached the global budget, until `renewsAt`. */
export class LlmUsageGlobalBudgetReachedError extends Schema.TaggedError<LlmUsageGlobalBudgetReachedError>()(
  'LlmUsageGlobalBudgetReachedError',
  { renewsAt: Schema.DateTimeUtc },
  { httpApiStatus: 429 },
) {
  override get message() {
    return `every user's spend reached the global budget until ${DateTime.formatIso(this.renewsAt)}`
  }
}
