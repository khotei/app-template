import { Context, Effect, Layer, Option } from 'effect'

import type { UserId } from '@app-template/application/user/model'

import type { LlmUsageLimitReachedError } from '#usage/domain/llm-usage-limit.model'
import { LlmUsageTotalsPolicy } from '#usage/domain/llm-usage-totals-policy'
import { LlmUsageService } from '#usage/services/llm-usage.service'
import { PeriodLlmUsageService } from '#usage/services/period-llm-usage.service'
import { UserLlmUsageAllowance } from '#usage/services/user-llm-usage-allowance'

/** A user's usages, as their allowance counts them. */
export class UserLlmUsageService extends Context.Service<
  UserLlmUsageService,
  {
    /**
     * Passes a user whose spend in their current period is below their allowance, and any user
     * while no allowance is set, reading nothing.
     */
    readonly ensureBelowAllowance: (
      userId: UserId,
    ) => Effect.Effect<void, LlmUsageLimitReachedError>
  }
>()('@app-template/application/usage/services/UserLlmUsageService', {
  make: Effect.gen(function* () {
    const usages = yield* LlmUsageService
    const periods = yield* PeriodLlmUsageService
    const allowance = yield* UserLlmUsageAllowance

    const ensureBelowAllowance = Effect.fn('UserLlmUsageService.ensureBelowAllowance')(function* (
      userId: UserId,
    ) {
      yield* Effect.annotateCurrentSpan({ userId })
      if (Option.isNone(allowance)) return

      const period = yield* periods.getCurrent(userId)
      const totals = yield* usages.aggregate({
        userId,
        createdAt: { from: period.startedAt, to: period.endsAt },
      })

      yield* LlmUsageTotalsPolicy.ensureBelow(totals, { limit: allowance.value, period })
    })

    return { ensureBelowAllowance }
  }),
}) {
  static readonly layerNoDeps = Layer.effect(this, this.make)
  static readonly layer = this.layerNoDeps.pipe(
    Layer.provide([PeriodLlmUsageService.layer, LlmUsageService.layer]),
  )
}
