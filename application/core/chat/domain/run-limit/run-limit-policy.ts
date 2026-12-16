import { Effect } from 'effect'

import type { UserId } from '@app-template/application/user/domain'

import { type RunLimit, RunLimitReachedError } from '#chat/domain/run-limit/run-limit.model'

/** The checks a user's active Runs pass before an ask or a retry. */
export class RunLimitPolicy {
  /** An ask or a retry takes a user with fewer active Runs than `limit`. */
  static readonly ensureBelow = Effect.fnUntraced(function* (
    active: number,
    { userId, limit }: { readonly userId: UserId; readonly limit: RunLimit },
  ) {
    if (active >= limit) {
      return yield* new RunLimitReachedError({ userId })
    }
  })
}
