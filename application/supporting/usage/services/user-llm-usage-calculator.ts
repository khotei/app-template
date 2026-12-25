import { Context, Effect, Layer } from 'effect'

import type { UserId } from '@app-template/application/user/domain'

import { UserLlmUsageState } from '#usage/domain/user-llm-usage/user-llm-usage-state'
import type { UserLlmUsage } from '#usage/domain/user-llm-usage/user-llm-usage.model'
import { LlmUsageRepository } from '#usage/infra/data/llm-usage.repository'
import { UserLlmUsageLimit } from '#usage/infra/settings/user-llm-usage-limit'
import { LlmUsagePeriodCalculator } from '#usage/services/llm-usage-period-calculator'

/** A user's usage of their current period, as they and their limit read it. */
export class UserLlmUsageCalculator extends Context.Service<
  UserLlmUsageCalculator,
  {
    readonly getCurrent: (userId: UserId) => Effect.Effect<UserLlmUsage>
  }
>()('@app-template/application/supporting/usage/services/UserLlmUsageCalculator', {
  make: Effect.gen(function* () {
    const usages = yield* LlmUsageRepository
    const periods = yield* LlmUsagePeriodCalculator
    const limit = yield* UserLlmUsageLimit

    const getCurrent = Effect.fn('UserLlmUsageCalculator.getCurrent')(function* (userId: UserId) {
      yield* Effect.annotateCurrentSpan({ userId })

      const period = yield* periods.getCurrent(userId)
      const totals = yield* usages.sum({
        createdAt: { from: period.startedAt, to: period.endsAt },
        userId,
      })

      return UserLlmUsageState.build(totals, { limit, period })
    })

    return { getCurrent }
  }),
}) {
  static readonly layerNoDeps = Layer.effect(this, this.make)
  static readonly layer = this.layerNoDeps.pipe(
    Layer.provide([LlmUsagePeriodCalculator.layer, LlmUsageRepository.layer]),
  )
}
