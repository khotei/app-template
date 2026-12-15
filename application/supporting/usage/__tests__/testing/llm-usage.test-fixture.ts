import { DateTime } from 'effect'

import { UserId } from '@app-template/application/user/domain'
import type { LlmUsageColumns } from '@app-template/kernel/data'

/** A fixture: the user whose usages `firstUsage` opens. */
export const user = UserId.make('0192d4e0-7b3a-7c00-8000-000000000010')

/** A fixture: ten hours before the test clock's now, the epoch. */
export const startedAt = DateTime.makeUnsafe('1969-12-31T14:00:00.000Z')

/** A fixture: the first usage of the user's open period, started ten hours ago, as its row. */
export const firstUsage: LlmUsageColumns = {
  id: '0192d4e0-7b3a-7c00-8000-0000000000c1',
  userId: user,
  purpose: 'reply',
  outcome: 'end_turn',
  model: 'claude-sonnet-5-5',
  inputTokens: 10,
  outputTokens: 5,
  cacheReadTokens: 100,
  cacheWriteTokens: 20,
  costNanousd: 130_000,
  costEstimated: false,
  periodStartedAt: DateTime.toDateUtc(startedAt),
  createdAt: DateTime.toDateUtc(startedAt),
}
