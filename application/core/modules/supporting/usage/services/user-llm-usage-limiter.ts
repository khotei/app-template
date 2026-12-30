import { Context, Effect, Layer, Option } from 'effect'

import { type LlmUsageLimitReachedError, LlmUsageTotalsPolicy } from '@app-template/domain/usage'
import type { UserId } from '@app-template/domain/user'

import { UserLlmUsageLimit } from '#usage/infra/settings/user-llm-usage-limit'
import { UserLlmUsageCalculator } from '#usage/services/user-llm-usage-calculator'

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
>()('@app-template/application/core/modules/supporting/usage/services/UserLlmUsageLimiter', {
  make: Effect.gen(function* () {
    const calculator = yield* UserLlmUsageCalculator
    const limit = yield* UserLlmUsageLimit

    const ensureBelowLimit = Effect.fn('UserLlmUsageLimiter.ensureBelowLimit')(function* (
      userId: UserId,
    ) {
      if (Option.isNone(limit)) return

      const usage = yield* calculator.getCurrent(userId)
      yield* LlmUsageTotalsPolicy.ensureBelowLimit(usage.totals, {
        limit: limit.value,
        period: usage.period,
      })
    })

    return { ensureBelowLimit }
  }),
}) {
  static readonly layerNoDeps = Layer.effect(this, this.make)
  static readonly layer = this.layerNoDeps.pipe(Layer.provide(UserLlmUsageCalculator.layer))
}
