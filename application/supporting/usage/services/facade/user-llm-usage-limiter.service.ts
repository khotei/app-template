import { Context, Effect, Layer, Option } from 'effect'

import type { UserId } from '@app-template/application/user/domain'

import type { LlmUsageLimitReachedError } from '#usage/domain/llm-usage-limit/llm-usage-limit.model'
import { LlmUsageTotalsPolicy } from '#usage/domain/llm-usage-totals/llm-usage-totals-policy'
import { UserLlmUsageCalculator } from '#usage/services/facade/user-llm-usage-calculator/user-llm-usage-calculator.service'
import { UserLlmUsageLimit } from '#usage/services/facade/user-llm-usage-calculator/user-llm-usage-limit'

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
>()('@app-template/application/supporting/usage/services/facade/UserLlmUsageLimiter', {
  make: Effect.gen(function* () {
    const calculator = yield* UserLlmUsageCalculator
    const limit = yield* UserLlmUsageLimit

    const ensureBelowLimit = Effect.fn('UserLlmUsageLimiter.ensureBelowLimit')(function* (
      userId: UserId,
    ) {
      yield* Effect.annotateCurrentSpan({ userId })
      if (Option.isNone(limit)) return

      const usage = yield* calculator.getCurrent(userId)
      yield* Effect.fromResult(
        LlmUsageTotalsPolicy.ensureBelowLimit(usage.totals, {
          limit: limit.value,
          period: usage.period,
        }),
      )
    })

    return { ensureBelowLimit }
  }),
}) {
  static readonly layerNoDeps = Layer.effect(this, this.make)
  static readonly layer = this.layerNoDeps.pipe(Layer.provide(UserLlmUsageCalculator.layer))
}
