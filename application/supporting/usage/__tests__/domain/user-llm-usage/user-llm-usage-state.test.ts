import { assert, describe, it } from '@effect/vitest'
import { DateTime, Option } from 'effect'

import { LlmUsageLimit } from '#usage/domain/llm-usage-limit/llm-usage-limit.model'
import { LlmUsagePeriod } from '#usage/domain/llm-usage-period/llm-usage-period.model'
import { LlmUsageTotals } from '#usage/domain/llm-usage-totals/llm-usage-totals.model'
import { UserLlmUsageState } from '#usage/domain/user-llm-usage/user-llm-usage-state'
import { UserLlmUsage } from '#usage/domain/user-llm-usage/user-llm-usage.model'

const period = new LlmUsagePeriod({
  endsAt: DateTime.makeUnsafe('2026-12-17T09:00:00.000Z'),
  startedAt: DateTime.makeUnsafe('2026-12-16T09:00:00.000Z'),
})

/** The totals of six calls costing $0.0632. */
const totals = new LlmUsageTotals({
  cacheReadTokens: 0,
  cacheWriteTokens: 0,
  calls: 6,
  costNanousd: 63_200_000,
  inputTokens: 5_120,
  outputTokens: 2_400,
})

describe('UserLlmUsageState.build', () => {
  it.each([
    {
      limit: Option.some(LlmUsageLimit.make(50_000_000)),
      name: 'the spend capped at a limit it passed',
      spentNanousd: 50_000_000,
    },
    {
      limit: Option.some(LlmUsageLimit.make(63_200_001)),
      name: 'the whole spend a nanousd below its limit',
      spentNanousd: 63_200_000,
    },
    { limit: Option.none(), name: 'the whole spend under no limit', spentNanousd: 63_200_000 },
  ])('builds $name, the totals as they came', ({ limit, spentNanousd }) => {
    assert.deepStrictEqual(
      UserLlmUsageState.build(totals, { limit, period }),
      new UserLlmUsage({ limit, period, spentNanousd, totals }),
    )
  })
})
