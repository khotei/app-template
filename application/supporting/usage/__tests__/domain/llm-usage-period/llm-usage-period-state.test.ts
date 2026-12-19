import { assert, describe, it } from '@effect/vitest'
import { DateTime, Option } from 'effect'

import { LlmUsagePeriodState } from '#usage/domain/llm-usage-period/llm-usage-period-state'
import { LlmUsagePeriod } from '#usage/domain/llm-usage-period/llm-usage-period.model'

const now = DateTime.makeUnsafe('2026-12-15T20:00:00.000Z')

describe('LlmUsagePeriodState.buildOpenFrom', () => {
  it('is 24 hours before now, the start a period still open has passed', () => {
    assert.deepStrictEqual(
      LlmUsagePeriodState.buildOpenFrom(now),
      DateTime.makeUnsafe('2026-12-14T20:00:00.000Z'),
    )
  })
})

describe('LlmUsagePeriodState.buildCurrent', () => {
  it.each([
    {
      name: 'the open period, ending 24 hours after its start',
      openStartedAt: Option.some(DateTime.makeUnsafe('2026-12-15T10:00:00.000Z')),
      period: new LlmUsagePeriod({
        startedAt: DateTime.makeUnsafe('2026-12-15T10:00:00.000Z'),
        endsAt: DateTime.makeUnsafe('2026-12-16T10:00:00.000Z'),
      }),
    },
    {
      name: 'a new period at now when none is open',
      openStartedAt: Option.none(),
      period: new LlmUsagePeriod({
        startedAt: now,
        endsAt: DateTime.makeUnsafe('2026-12-16T20:00:00.000Z'),
      }),
    },
    {
      name: 'a new period at now when the one read ends at now',
      openStartedAt: Option.some(DateTime.makeUnsafe('2026-12-14T20:00:00.000Z')),
      period: new LlmUsagePeriod({
        startedAt: now,
        endsAt: DateTime.makeUnsafe('2026-12-16T20:00:00.000Z'),
      }),
    },
  ])('builds $name', ({ openStartedAt, period }) => {
    assert.deepStrictEqual(LlmUsagePeriodState.buildCurrent(openStartedAt, now), period)
  })
})
