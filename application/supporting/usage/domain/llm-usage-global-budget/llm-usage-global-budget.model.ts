import { DateTime, Schema } from 'effect'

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
