import { Context, Effect, Layer, Option } from 'effect'

import { activeRunStatuses, type AskLimitError, RunLimitPolicy } from '@app-template/domain/chat'
import type { UserId } from '@app-template/domain/user'
import { LlmUsageGlobalBudgetLimiter, UserLlmUsageLimiter } from '@app-template/modules/usage'

import { RunRepository } from '#chat/infra/data/run.repository'
import { UserRunLimit } from '#chat/infra/settings/user-run-limit'

/** Refuses a user's new Run past any limit on an ask: the user's spend, the budget, the Runs in flight. */
export class RunLimiter extends Context.Service<
  RunLimiter,
  {
    readonly ensureWithinLimits: (userId: UserId) => Effect.Effect<void, AskLimitError>
  }
>()('@app-template/application/core/modules/core/chat/services/RunLimiter', {
  make: Effect.gen(function* () {
    const usages = yield* UserLlmUsageLimiter
    const budgets = yield* LlmUsageGlobalBudgetLimiter
    const runs = yield* RunRepository
    const limit = yield* UserRunLimit

    const ensureWithinLimits = Effect.fn('RunLimiter.ensureWithinLimits')(function* (
      userId: UserId,
    ) {
      yield* usages.ensureBelowLimit(userId)
      // Parallel asks and Runs in flight may pass the budget: no lock holds a sum across records.
      yield* budgets.ensureBelowBudget
      if (Option.isNone(limit)) return

      // Parallel asks may overshoot this count, by one Run each: no lock holds it to the insert.
      const activeCount = yield* runs.count({ status: activeRunStatuses, userId })

      yield* RunLimitPolicy.ensureBelowLimit(activeCount, { limit: limit.value, userId })
    })

    return { ensureWithinLimits }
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
