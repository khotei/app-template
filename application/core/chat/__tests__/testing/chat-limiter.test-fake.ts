import { DateTime, Effect, Layer } from 'effect'

import { LlmUsageGlobalBudgetLimiter, UserLlmUsageLimiter } from '@app-template/application/usage'
import { LlmUsageLimitReachedError } from '@app-template/application/usage/domain'

/** A fixture: the refusal `UsagesRefusingTest` fails with. */
export const limitReached = new LlmUsageLimitReachedError({
  renewsAt: DateTime.makeUnsafe('2026-12-16T10:00:00.000Z'),
})

/** A stub of usage's limiter passing every user, as below their spend's limit. */
export const UsagesPassingTest = Layer.mock(UserLlmUsageLimiter, {
  ensureBelowLimit: () => Effect.void,
})

/** A stub of usage's limiter refusing every user, as at their spend's limit. */
export const UsagesRefusingTest = Layer.mock(UserLlmUsageLimiter, {
  ensureBelowLimit: () => Effect.fail(limitReached),
})

/**
 * A stub of usage's budget limiter passing every create, ask and retry, as under the global budget.
 */
export const BudgetsPassingTest = Layer.mock(LlmUsageGlobalBudgetLimiter, {
  ensureBelowBudget: Effect.void,
})

/** The stubs of usage's two limiters for a case past the limits, the count of its Runs off. */
export const limitsPassing = { budgets: BudgetsPassingTest, usages: UsagesPassingTest }
