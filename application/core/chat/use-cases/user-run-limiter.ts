import { Context, Effect, Layer, Option } from 'effect'

import { LlmUsageGlobalBudgetLimiter, UserLlmUsageLimiter } from '@app-template/application/usage'
import type {
  LlmUsageGlobalBudgetReachedError,
  LlmUsageLimitReachedError,
} from '@app-template/application/usage/domain'
import type { UserId } from '@app-template/application/user/domain'
import { Where } from '@app-template/kernel/data'

import { RunLimitPolicy } from '#chat/domain/run-limit/run-limit-policy'
import type { RunLimitReachedError } from '#chat/domain/run-limit/run-limit.model'
import { activeRunStatuses } from '#chat/domain/run/run.model'
import { RunRepository } from '#chat/infra/data/run.repository'
import { UserRunLimit } from '#chat/infra/settings/user-run-limit'

/** Refuses a user's new Run past any limit on an ask: the user's spend, the budget, the Runs in flight. */
export class UserRunLimiter extends Context.Service<
  UserRunLimiter,
  {
    readonly ensureBelowLimits: (
      userId: UserId,
    ) => Effect.Effect<
      void,
      LlmUsageGlobalBudgetReachedError | LlmUsageLimitReachedError | RunLimitReachedError
    >
  }
>()('@app-template/application/core/chat/use-cases/UserRunLimiter', {
  make: Effect.gen(function* () {
    const usages = yield* UserLlmUsageLimiter
    const budgets = yield* LlmUsageGlobalBudgetLimiter
    const runs = yield* RunRepository
    const limit = yield* UserRunLimit

    const ensureBelowLimits = Effect.fn('UserRunLimiter.ensureBelowLimits')(function* (
      userId: UserId,
    ) {
      yield* usages.ensureBelowLimit(userId)
      // Parallel asks and Runs in flight may pass the budget; an exact bound is roadmap 39.
      yield* budgets.ensureBelowBudget()
      if (Option.isNone(limit)) return

      /*
       * Parallel asks may overshoot this count, by one Run each; an exact limit is roadmap 39
       * (`active-runs-hardening`).
       */
      const active = yield* runs.count(Where.encode({ status: activeRunStatuses, userId }))

      yield* RunLimitPolicy.ensureBelow(active, { limit: limit.value, userId })
    })

    return { ensureBelowLimits }
  }),
}) {
  static readonly layerNoDeps = Layer.effect(this, this.make)
  static readonly layer = this.layerNoDeps.pipe(
    Layer.provide([
      UserLlmUsageLimiter.layer,
      LlmUsageGlobalBudgetLimiter.layer,
      RunRepository.layer,
    ]),
  )
}
