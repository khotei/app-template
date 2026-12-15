import { assert, describe, it } from '@effect/vitest'
import { Array as Arr, DateTime, Effect, Layer, Option, Ref } from 'effect'

import { UserId } from '@app-template/application/user/model'
import type { LlmUsageColumns } from '@app-template/kernel/data'
import { epoch } from '@app-template/packages/testing'

import type { LlmUsageEntitySelectWhere } from '#usage/data/llm-usage.entity'
import { LlmUsageRepository } from '#usage/data/llm-usage.repository'
import { LlmUsagePeriod } from '#usage/domain/llm-usage-period.model'
import { LlmUsageService } from '#usage/services/llm-usage.service'
import { PeriodLlmUsageService } from '#usage/services/period-llm-usage.service'

const user = UserId.make('0192d4e0-7b3a-7c00-8000-000000000010')

/** Ten hours before the test clock's now, the epoch. */
const startedAt = DateTime.makeUnsafe('1969-12-31T14:00:00.000Z')

/** The first usage of the user's open period, started ten hours ago. */
const firstUsage: LlmUsageColumns = {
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

/** The service over the usages' service and a repository that implements only what the case gives. */
const periodLlmUsageServiceOver = (usages: Layer.PartialEffectful<LlmUsageRepository['Service']>) =>
  PeriodLlmUsageService.layerNoDeps.pipe(
    Layer.provide(LlmUsageService.layerNoDeps),
    Layer.provide(Layer.mock(LlmUsageRepository, usages)),
  )

describe('PeriodLlmUsageService', () => {
  it.effect.each([
    {
      name: 'the open period of its first usage',
      first: Option.some(firstUsage),
      period: new LlmUsagePeriod({
        startedAt,
        endsAt: DateTime.makeUnsafe('1970-01-01T14:00:00.000Z'),
      }),
    },
    {
      name: 'a new period at now when none is open',
      first: Option.none(),
      period: new LlmUsagePeriod({
        startedAt: epoch,
        endsAt: DateTime.makeUnsafe('1970-01-02T00:00:00.000Z'),
      }),
    },
  ])(
    "getCurrent is $name, read among the user's usages of the last 24 hours",
    ({ first, period }) => {
      const wheres = Ref.makeUnsafe<ReadonlyArray<LlmUsageEntitySelectWhere>>([])
      const openFrom = DateTime.toDateUtc(DateTime.makeUnsafe('1969-12-31T00:00:00.000Z'))
      return Effect.gen(function* () {
        const periods = yield* PeriodLlmUsageService

        const current = yield* periods.getCurrent(user)

        assert.deepStrictEqual(current, period)
        assert.deepStrictEqual(yield* Ref.get(wheres), [
          { userId: user, createdAt: { gte: openFrom }, periodStartedAt: { gte: openFrom } },
        ])
      }).pipe(
        Effect.provide(
          periodLlmUsageServiceOver({
            selectFirst: (where) =>
              Ref.update(wheres, (all) => Arr.append(all, where)).pipe(Effect.as(first)),
          }),
        ),
      )
    },
  )
})
