import { Context, DateTime, Effect, Layer, Option } from 'effect'

import { LlmUsageGlobalBudgetTermState } from '#usage/domain/llm-usage-global-budget-term/llm-usage-global-budget-term-state'
import type { LlmUsageGlobalBudgetReachedError } from '#usage/domain/llm-usage-global-budget/llm-usage-global-budget.model'
import { LlmUsageTotalsPolicy } from '#usage/domain/llm-usage-totals/llm-usage-totals-policy'
import { LlmUsageGlobalBudget } from '#usage/services/facade/llm-usage-global-budget-limiter/llm-usage-global-budget'
import { LlmUsageStore } from '#usage/services/llm-usage/llm-usage-store.service'

/** Every user's usages, as the global budget counts them. */
export class LlmUsageGlobalBudgetLimiter extends Context.Service<
  LlmUsageGlobalBudgetLimiter,
  {
    /**
     * Passes while every user's spend in the current term is below the budget, and always while
     * no budget is set, reading nothing.
     */
    readonly ensureBelowBudget: () => Effect.Effect<void, LlmUsageGlobalBudgetReachedError>
  }
>()(
  '@app-template/application/supporting/usage/services/facade/llm-usage-global-budget-limiter/LlmUsageGlobalBudgetLimiter',
  {
    make: Effect.gen(function* () {
      const usages = yield* LlmUsageStore
      const budget = yield* LlmUsageGlobalBudget

      const ensureBelowBudget = Effect.fn('LlmUsageGlobalBudgetLimiter.ensureBelowBudget')(
        function* () {
          if (Option.isNone(budget)) return

          const now = yield* DateTime.now
          const term = LlmUsageGlobalBudgetTermState.buildCurrent(now)
          const totals = yield* usages.sum({ createdAt: { from: term.startedAt } })

          yield* Effect.fromResult(
            LlmUsageTotalsPolicy.ensureBelowBudget(totals, { budget: budget.value, term }),
          )
        },
      )

      return { ensureBelowBudget }
    }),
  },
) {
  static readonly layerNoDeps = Layer.effect(this, this.make)
  static readonly layer = this.layerNoDeps.pipe(Layer.provide(LlmUsageStore.layer))
}
