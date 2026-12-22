import { Context, Effect, Layer } from 'effect'

import { LlmUsageGlobalBudgetLimiter, UserLlmUsageLimiter } from '@app-template/application/usage'
import type {
  LlmUsageGlobalBudgetReachedError,
  LlmUsageLimitReachedError,
} from '@app-template/application/usage/domain'
import type { UserId } from '@app-template/application/user/domain'

import type { RunLimitReachedError } from '#chat/domain/run-limit/run-limit.model'
import { RunRepository } from '#chat/infra/data/run.repository'
import { UserRunLimit } from '#chat/use-cases/user-run-limit'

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
      return yield* Effect.die(['todo', userId, usages, budgets, runs, limit])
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
