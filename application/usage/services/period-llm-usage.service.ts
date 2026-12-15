import { Context, DateTime, Effect, Layer, Option } from 'effect'

import type { UserId } from '@app-template/application/user/model'

import type { LlmUsagePeriod } from '#usage/domain/llm-usage-period.model'
import { LlmUsagePeriodState } from '#usage/domain/llm-usage-period-state'
import { LlmUsageService } from '#usage/services/llm-usage.service'

/** A user's periods, as their usages open them. */
export class PeriodLlmUsageService extends Context.Service<
  PeriodLlmUsageService,
  {
    /**
     * The user's period open now, or the one a usage billed now starts: the one place that decides
     * it, so a caller takes the period it returns.
     */
    readonly getCurrent: (userId: UserId) => Effect.Effect<LlmUsagePeriod>
  }
>()('@app-template/application/usage/services/PeriodLlmUsageService', {
  make: Effect.gen(function* () {
    const usages = yield* LlmUsageService

    const getCurrent = Effect.fn('PeriodLlmUsageService.getCurrent')(function* (userId: UserId) {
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

    return { getCurrent }
  }),
}) {
  static readonly layerNoDeps = Layer.effect(this, this.make)
  static readonly layer = this.layerNoDeps.pipe(Layer.provide(LlmUsageService.layer))
}
