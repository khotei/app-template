import { DateTime } from 'effect'

import { UserId } from '@app-template/application/user/domain'

import { LlmUsageBudget } from '#usage/domain/llm-usage-budget/llm-usage-budget.model'
import { LlmUsageLimit } from '#usage/domain/llm-usage-limit/llm-usage-limit.model'
import { LlmUsageTotals } from '#usage/domain/llm-usage-totals/llm-usage-totals.model'
import { LlmUsage, LlmUsagePurpose } from '#usage/domain/llm-usage/llm-usage.model'
import { LlmUsageId } from '#usage/domain/llm-usage/llm-usage.util'

/** A fixture: the user whose usages `firstUsage` opens. */
export const user = UserId.make('0192d4e0-7b3a-7c00-8000-000000000010')

/** A fixture: ten hours before the test clock's now, the epoch. */
export const startedAt = DateTime.makeUnsafe('1969-12-31T14:00:00.000Z')

/**
 * A fixture: the first usage of the user's open period, written a second after the period's start.
 */
export const firstUsage = new LlmUsage({
  cacheReadTokens: 100,
  cacheWriteTokens: 20,
  costEstimated: false,
  costNanousd: 130_000,
  createdAt: DateTime.add(startedAt, { seconds: 1 }),
  id: LlmUsageId.make('0192d4e0-7b3a-7c00-8000-0000000000c1'),
  inputTokens: 10,
  model: 'claude-sonnet-5-5',
  outcome: 'end_turn',
  outputTokens: 5,
  periodStartedAt: startedAt,
  purpose: LlmUsagePurpose.make('reply'),
  userId: user,
})

/** A fixture: the totals of no usage. */
export const noTotals = new LlmUsageTotals({
  cacheReadTokens: 0,
  cacheWriteTokens: 0,
  calls: 0,
  costNanousd: 0,
  inputTokens: 0,
  outputTokens: 0,
})

/** A fixture: a limit of one dollar, in nanousd. */
export const oneUsd = LlmUsageLimit.make(1_000_000_000)

/** A fixture: a global budget of one dollar, in nanousd. */
export const oneUsdBudget = LlmUsageBudget.make(1_000_000_000)
