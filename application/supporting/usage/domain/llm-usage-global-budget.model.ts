import { DateTime, Schema } from 'effect'

/** An ask refused: every user's spend in the term reached the service's budget, until `renewsAt`. */
export class LlmUsageGlobalBudgetReachedError extends Schema.TaggedError<LlmUsageGlobalBudgetReachedError>()(
  'LlmUsageGlobalBudgetReachedError',
  { renewsAt: Schema.DateTimeUtc },
  { httpApiStatus: 429 },
) {
  override get message() {
    return `the service's spend reached its global budget until ${DateTime.formatIso(this.renewsAt)}`
  }
}
