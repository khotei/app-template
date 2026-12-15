import { assert, describe, it } from '@effect/vitest'
import { Array as Arr, DateTime, Effect, Layer, Option, Ref } from 'effect'

import { epoch } from '@app-template/packages/testing'

import { firstUsage, startedAt, user } from '#testing/usage/llm-usage.test-fixture'
import type { LlmUsageEntitySelectWhere } from '#usage/data/llm-usage.entity'
import { LlmUsageRepository } from '#usage/data/llm-usage.repository'
import { LlmUsagePeriod } from '#usage/domain/llm-usage-period/llm-usage-period.model'
import { LlmUsageStore } from '#usage/services/llm-usage/llm-usage-store.service'
import { LlmUsagePeriodCalculator } from '#usage/services/llm-usage-period/llm-usage-period-calculator.service'

/** The service over the usages' store and a repository that implements only what the case gives. */
const llmUsagePeriodCalculatorOver = (
  usages: Layer.PartialEffectful<LlmUsageRepository['Service']>,
) =>
  LlmUsagePeriodCalculator.layerNoDeps.pipe(
    Layer.provide(LlmUsageStore.layerNoDeps),
    Layer.provide(Layer.mock(LlmUsageRepository, usages)),
  )

describe('LlmUsagePeriodCalculator', () => {
  describe('getCurrent', () => {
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
    ])("is $name, read among the user's usages of the last 24 hours", ({ first, period }) => {
      const wheres = Ref.makeUnsafe<ReadonlyArray<LlmUsageEntitySelectWhere>>([])
      const openFrom = DateTime.toDateUtc(DateTime.makeUnsafe('1969-12-31T00:00:00.000Z'))
      return Effect.gen(function* () {
        const periods = yield* LlmUsagePeriodCalculator

        const current = yield* periods.getCurrent(user)

        assert.deepStrictEqual(current, period)
        assert.deepStrictEqual(yield* Ref.get(wheres), [
          { userId: user, createdAt: { gte: openFrom }, periodStartedAt: { gte: openFrom } },
        ])
      }).pipe(
        Effect.provide(
          llmUsagePeriodCalculatorOver({
            selectFirst: (where) =>
              Ref.update(wheres, (all) => Arr.append(all, where)).pipe(Effect.as(first)),
          }),
        ),
      )
    })
  })
})
