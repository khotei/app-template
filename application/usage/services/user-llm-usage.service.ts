import { Context, DateTime, Effect, Layer, Option } from 'effect'

import type { UserId } from '@app-template/application/user/model'

import type { LlmUsagePeriod } from '#usage/domain/llm-usage-period.model'
import { LlmUsagePeriodState } from '#usage/domain/llm-usage-period-state'
import type { LlmUsageLimitReachedError } from '#usage/domain/llm-usage-totals.model'
import { LlmUsageTotalsPolicy } from '#usage/domain/llm-usage-totals-policy'
import { LlmUsageService } from '#usage/services/llm-usage.service'
import { UserLlmUsageAllowance } from '#usage/services/user-llm-usage-allowance'

/** A user's usages, as their allowance counts them. */
export class UserLlmUsageService extends Context.Service<
  UserLlmUsageService,
  {
    /**
     * The user's period open now, or the one a usage billed now starts: the one place that decides
     * it, so a caller takes the period it returns.
     */
    readonly getCurrentPeriod: (userId: UserId) => Effect.Effect<LlmUsagePeriod>
    /** Passes a user whose spend in their current period is below their allowance. */
    readonly ensureUnspent: (userId: UserId) => Effect.Effect<void, LlmUsageLimitReachedError>
  }
>()('@app-template/application/usage/services/UserLlmUsageService', {
  make: Effect.gen(function* () {
    const usages = yield* LlmUsageService
    const allowance = yield* UserLlmUsageAllowance

    const getCurrentPeriod = Effect.fn('UserLlmUsageService.getCurrentPeriod')(function* (
      userId: UserId,
    ) {
      const now = yield* DateTime.now
      const openFrom = LlmUsagePeriodState.buildOpenFrom(now)

      // The `createdAt` bound keeps the read on the `(user_id, created_at)` index.
      const first = yield* usages.getFirst({
        userId,
        createdAt: { from: openFrom },
        periodStartedAt: { from: openFrom },
      })
      return LlmUsagePeriodState.buildCurrent(
        Option.map(first, (usage) => usage.periodStartedAt),
        now,
      )
    })

    const ensureUnspent = Effect.fn('UserLlmUsageService.ensureUnspent')(function* (
      userId: UserId,
    ) {
      yield* Effect.annotateCurrentSpan({ userId })

      const period = yield* getCurrentPeriod(userId)
      const totals = yield* usages.aggregate({
        userId,
        createdAt: { from: period.startedAt, to: period.endsAt },
      })

      yield* LlmUsageTotalsPolicy.ensureBelow(totals, { limit: allowance, period })
    })

    return { getCurrentPeriod, ensureUnspent }
  }),
}) {
  static readonly layerNoDeps = Layer.effect(this, this.make)
  static readonly layer = this.layerNoDeps.pipe(Layer.provide(LlmUsageService.layer))
}
