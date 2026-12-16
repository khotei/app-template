import { Context, Effect, Layer } from 'effect'

import type { UserId } from '@app-template/application/user/domain'

import { UserLlmUsageState } from '#usage/domain/user-llm-usage/user-llm-usage-state'
import type { UserLlmUsage } from '#usage/domain/user-llm-usage.model'
import { UserLlmUsageLimit } from '#usage/services/facade/user-llm-usage-limiter/user-llm-usage-limit'
import { LlmUsageStore } from '#usage/services/llm-usage/llm-usage-store.service'
import { LlmUsagePeriodCalculator } from '#usage/services/llm-usage-period/llm-usage-period-calculator.service'

/** A user's usage of their current period, as they and their limit read it. */
export class UserLlmUsageCalculator extends Context.Service<
  UserLlmUsageCalculator,
  {
    /** The user's usage of their current period: its totals, the spend capped at the limit. */
    readonly getCurrent: (userId: UserId) => Effect.Effect<UserLlmUsage>
  }
>()('@app-template/application/supporting/usage/services/facade/UserLlmUsageCalculator', {
  make: Effect.gen(function* () {
    const usages = yield* LlmUsageStore
    const periods = yield* LlmUsagePeriodCalculator
    const limit = yield* UserLlmUsageLimit

    const getCurrent = Effect.fn('UserLlmUsageCalculator.getCurrent')(function* (userId: UserId) {
      yield* Effect.annotateCurrentSpan({ userId })

      const period = yield* periods.getCurrent(userId)
      const totals = yield* usages.aggregate({
        userId,
        createdAt: { from: period.startedAt, to: period.endsAt },
      })

      return UserLlmUsageState.build(totals, { period, limit })
    })

    return { getCurrent }
  }),
}) {
  static readonly layerNoDeps = Layer.effect(this, this.make)
  static readonly layer = this.layerNoDeps.pipe(
    Layer.provide([LlmUsagePeriodCalculator.layer, LlmUsageStore.layer]),
  )
}
