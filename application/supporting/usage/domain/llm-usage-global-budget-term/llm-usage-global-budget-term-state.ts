import { DateTime } from 'effect'

import { LlmUsageGlobalBudgetTerm } from '#usage/domain/llm-usage-global-budget-term/llm-usage-global-budget-term.model'

/** What a time says of the global budget's term open at it. */
export class LlmUsageGlobalBudgetTermState {
  /** The UTC day `now` falls in, its end excluded. */
  static readonly buildCurrent = (now: DateTime.Utc) => {
    const startedAt = DateTime.startOf(now, 'day')
    return new LlmUsageGlobalBudgetTerm({ startedAt, endsAt: DateTime.add(startedAt, { days: 1 }) })
  }
}
