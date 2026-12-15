import { Context, Effect, Layer, Option } from 'effect'

import type { UserId } from '@app-template/application/user/domain'

import type { LlmUsageLimitReachedError } from '#usage/domain/llm-usage-limit.model'
import { LlmUsageTotalsPolicy } from '#usage/domain/llm-usage-totals/llm-usage-totals-policy'
import { UserLlmUsageLimit } from '#usage/services/facade/user-llm-usage-limiter/user-llm-usage-limit'
import { LlmUsageStore } from '#usage/services/llm-usage/llm-usage-store.service'
import { LlmUsagePeriodCalculator } from '#usage/services/llm-usage-period/llm-usage-period-calculator.service'

/** A user's usages, as their limit counts them. */
export class UserLlmUsageLimiter extends Context.Service<
  UserLlmUsageLimiter,
  {
    /**
     * Passes a user whose spend in their current period is below their limit, and any user
     * while no limit is set, reading nothing.
     */
    readonly ensureBelowLimit: (userId: UserId) => Effect.Effect<void, LlmUsageLimitReachedError>
  }
>()(
  '@app-template/application/supporting/usage/services/facade/user-llm-usage-limiter/UserLlmUsageLimiter',
  {
    make: Effect.gen(function* () {
      const usages = yield* LlmUsageStore
      const periods = yield* LlmUsagePeriodCalculator
      const limit = yield* UserLlmUsageLimit

      const ensureBelowLimit = Effect.fn('UserLlmUsageLimiter.ensureBelowLimit')(function* (
        userId: UserId,
      ) {
        yield* Effect.annotateCurrentSpan({ userId })
        if (Option.isNone(limit)) return

        const period = yield* periods.getCurrent(userId)
        const totals = yield* usages.aggregate({
          userId,
          createdAt: { from: period.startedAt, to: period.endsAt },
        })

        yield* LlmUsageTotalsPolicy.ensureBelow(totals, { limit: limit.value, period })
      })

      return { ensureBelowLimit }
    }),
  },
) {
  static readonly layerNoDeps = Layer.effect(this, this.make)
  static readonly layer = this.layerNoDeps.pipe(
    Layer.provide([LlmUsagePeriodCalculator.layer, LlmUsageStore.layer]),
  )
}
