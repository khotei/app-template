import { Schema } from 'effect'

import type {
  LlmUsageGlobalBudgetReachedError,
  LlmUsageLimitReachedError,
} from '@app-template/application/usage/domain'
import { UserId } from '@app-template/application/user/domain'

/** The most Runs a user may have active at once. */
export const RunLimit = Schema.Int.check(Schema.isGreaterThan(0)).pipe(Schema.brand('RunLimit'))
export type RunLimit = typeof RunLimit.Type

/** A create, an ask or a retry refused: the user `userId` has as many active Runs as their limit. */
export class RunLimitReachedError extends Schema.TaggedError<RunLimitReachedError>()(
  'RunLimitReachedError',
  { userId: UserId },
  { httpApiStatus: 429 },
) {
  override get message() {
    return `the user ${this.userId} has as many active Runs as their limit`
  }
}

/**
 * A create, an ask or a retry refused by any limit on one: the user's spend, the budget, the
 * active Runs.
 */
export type AskLimitError =
  LlmUsageGlobalBudgetReachedError | LlmUsageLimitReachedError | RunLimitReachedError
