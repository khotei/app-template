import { assert, describe, it } from '@effect/vitest'
import { DateTime, Option } from 'effect'

import { LlmUsageLimit } from '#usage/domain/llm-usage-limit/llm-usage-limit.model'
import { LlmUsagePeriod } from '#usage/domain/llm-usage-period/llm-usage-period.model'
import { LlmUsageTotals } from '#usage/domain/llm-usage-totals/llm-usage-totals.model'
import { UserLlmUsage } from '#usage/domain/user-llm-usage/user-llm-usage.model'
import { UserLlmUsageState } from '#usage/domain/user-llm-usage/user-llm-usage-state'

const period = new LlmUsagePeriod({
  startedAt: DateTime.makeUnsafe('2026-12-16T09:00:00.000Z'),
  endsAt: DateTime.makeUnsafe('2026-12-17T09:00:00.000Z'),
})

/** The totals of six calls costing $0.0632. */
const totals = {
  calls: 6,
  inputTokens: 5_120,
  outputTokens: 2_400,
  cacheReadTokens: 0,
  cacheWriteTokens: 0,
  costNanousd: 63_200_000,
}

describe('UserLlmUsageState.build', () => {
  it.each([
    {
      name: 'the spend capped at a limit it passed',
      limit: Option.some(LlmUsageLimit.make(50_000_000)),
      spentNanousd: 50_000_000,
    },
    { name: 'the whole spend under no limit', limit: Option.none(), spentNanousd: 63_200_000 },
  ])('builds $name, the totals as they came', ({ limit, spentNanousd }) => {
    assert.deepStrictEqual(
      UserLlmUsageState.build(totals, { period, limit }),
      new UserLlmUsage({ period, totals: new LlmUsageTotals(totals), spentNanousd, limit }),
    )
  })
})
