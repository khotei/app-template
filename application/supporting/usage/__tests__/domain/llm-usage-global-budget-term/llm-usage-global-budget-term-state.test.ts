import { assert, describe, it } from '@effect/vitest'
import { DateTime } from 'effect'

import { LlmUsageGlobalBudgetTermState } from '#usage/domain/llm-usage-global-budget-term/llm-usage-global-budget-term-state'
import { LlmUsageGlobalBudgetTerm } from '#usage/domain/llm-usage-global-budget-term/llm-usage-global-budget-term.model'

describe('LlmUsageGlobalBudgetTermState.buildCurrent', () => {
  it("builds the UTC day of now's last millisecond, ending at the next midnight", () => {
    assert.deepStrictEqual(
      LlmUsageGlobalBudgetTermState.buildCurrent(DateTime.makeUnsafe('2026-12-16T23:59:59.999Z')),
      new LlmUsageGlobalBudgetTerm({
        endsAt: DateTime.makeUnsafe('2026-12-17T00:00:00.000Z'),
        startedAt: DateTime.makeUnsafe('2026-12-16T00:00:00.000Z'),
      }),
    )
  })
})
