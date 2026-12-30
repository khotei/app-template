import { Effect } from 'effect'

import { type RunLimit, RunLimitReachedError } from '#chat/run-limit/run-limit.model'
import type { UserId } from '#user'

/** The checks a user's active Runs pass before a create, an ask or a retry. */
export class RunLimitPolicy {
  /** A create, an ask or a retry takes a user with fewer active Runs than `limit`. */
  static readonly ensureBelowLimit = (
    activeCount: number,
    { userId, limit }: { readonly userId: UserId; readonly limit: RunLimit },
  ): Effect.Effect<void, RunLimitReachedError> =>
    activeCount >= limit ? Effect.fail(new RunLimitReachedError({ userId })) : Effect.void
}
