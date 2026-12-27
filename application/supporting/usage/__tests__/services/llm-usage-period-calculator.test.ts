import { assert, describe, it } from '@effect/vitest'
import { DateTime, Effect, Layer, type Types } from 'effect'
import { Spy, TestClock } from 'effect/testing'

import { EntityOrder, type SelectOptionsOf } from '@app-template/kernel/data'
import { epoch, ranWith } from '@app-template/packages/testing'

import { firstUsage, startedAt, user } from '#testing/usage/llm-usage.test-fixture'
import { LlmUsagePeriod } from '#usage/domain/llm-usage-period/llm-usage-period.model'
import { LlmUsageRepository, type LlmUsagesWhere } from '#usage/infra/data/llm-usage.repository'
import { LlmUsagePeriodCalculator } from '#usage/services/llm-usage-period-calculator'

/** The service over a repository that implements only what the case gives. */
const layerLlmUsagePeriodCalculatorTest = (
  usages: Layer.PartialEffectful<LlmUsageRepository['Service']>,
) =>
  LlmUsagePeriodCalculator.layerNoDeps.pipe(Layer.provide(Layer.mock(LlmUsageRepository, usages)))

describe('LlmUsagePeriodCalculator', () => {
  describe('getCurrent', () => {
    it.effect.each([
      {
        found: [firstUsage],
        name: 'the open period of its first usage',
        period: new LlmUsagePeriod({
          endsAt: DateTime.makeUnsafe('1970-01-01T14:00:00.000Z'),
          startedAt,
        }),
      },
      {
        found: [],
        name: 'a new period at now when none is open',
        period: new LlmUsagePeriod({
          endsAt: DateTime.makeUnsafe('1970-01-02T00:00:00.000Z'),
          startedAt: epoch,
        }),
      },
    ])("is $name, one read among the user's usages of the last 24 hours", ({ found, period }) => {
      const reads = Spy.effect(
        (_read: {
          readonly options: Types.Simplify<
            SelectOptionsOf<'llmUsages'> & { readonly limit: number }
          >
          readonly where: LlmUsagesWhere
        }) => Effect.void,
      )
      const openFrom = DateTime.makeUnsafe('1969-12-31T00:00:00.000Z')
      return Effect.gen(function* () {
        const periods = yield* LlmUsagePeriodCalculator

        const current = yield* periods.getCurrent(user)

        assert.deepStrictEqual(current, period)
        assert.deepStrictEqual(yield* ranWith(reads), [
          {
            options: { limit: 1, orderBy: EntityOrder.earliest },
            where: {
              createdAt: { from: openFrom },
              periodStartedAt: { from: openFrom },
              userId: user,
            },
          },
        ])
      }).pipe(
        Effect.provide(
          layerLlmUsagePeriodCalculatorTest({
            // A period starts at the instant it was asked for, however long the read takes.
            select: (where, options) =>
              reads({ options, where }).pipe(
                Effect.andThen(TestClock.adjust('1 second')),
                Effect.as(found),
              ),
          }),
        ),
      )
    })
  })
})
