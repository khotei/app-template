import { Array as Arr, Context, DateTime, Effect, Layer, Option } from 'effect'

import type { UserId } from '@app-template/application/user/domain'
import { EntityOrder } from '@app-template/kernel/data'

import { LlmUsageRepository } from '#usage/data/llm-usage.repository'
import { LlmUsagePeriodState } from '#usage/domain/llm-usage-period/llm-usage-period-state'
import type { LlmUsagePeriod } from '#usage/domain/llm-usage-period/llm-usage-period.model'

/** A user's periods, as their usages open them. */
export class LlmUsagePeriodCalculator extends Context.Service<
  LlmUsagePeriodCalculator,
  {
    /**
     * The user's period open now, or the one a usage billed now starts: the one place that decides
     * it, so a caller takes the period it returns.
     */
    readonly getCurrent: (userId: UserId) => Effect.Effect<LlmUsagePeriod>
  }
>()(
  '@app-template/application/supporting/usage/services/llm-usage-period/LlmUsagePeriodCalculator',
  {
    make: Effect.gen(function* () {
      const usages = yield* LlmUsageRepository

      const getCurrent = Effect.fn('LlmUsagePeriodCalculator.getCurrent')(function* (
        userId: UserId,
      ) {
        const now = yield* DateTime.now
        const openFrom = LlmUsagePeriodState.buildOpenFrom(now)

        // The `createdAt` bound keeps the read on the `(user_id, created_at)` index.
        const first = yield* usages.select(
          { createdAt: { from: openFrom }, periodStartedAt: { from: openFrom }, userId },
          { limit: 1, orderBy: EntityOrder.inCreationOrder },
        )

        return LlmUsagePeriodState.buildCurrent(
          Option.map(Arr.head(first), (usage) => usage.periodStartedAt),
          now,
        )
      })

      return { getCurrent }
    }),
  },
) {
  static readonly layerNoDeps = Layer.effect(this, this.make)
  static readonly layer = this.layerNoDeps.pipe(Layer.provide(LlmUsageRepository.layer))
}
