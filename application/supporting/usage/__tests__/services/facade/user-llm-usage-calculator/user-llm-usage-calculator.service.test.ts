import { assert, describe, it } from '@effect/vitest'
import { Array as Arr, DateTime, Effect, Layer, Option, Ref } from 'effect'

import { firstUsage, startedAt, user } from '#testing/usage/llm-usage.test-fixture'
import type { LlmUsageEntitySelectWhere } from '#usage/data/llm-usage.entity'
import { LlmUsageRepository } from '#usage/data/llm-usage.repository'
import { LlmUsageLimit } from '#usage/domain/llm-usage-limit/llm-usage-limit.model'
import { LlmUsagePeriod } from '#usage/domain/llm-usage-period/llm-usage-period.model'
import { LlmUsageTotals } from '#usage/domain/llm-usage-totals/llm-usage-totals.model'
import { UserLlmUsage } from '#usage/domain/user-llm-usage/user-llm-usage.model'
import { UserLlmUsageCalculator } from '#usage/services/facade/user-llm-usage-calculator/user-llm-usage-calculator.service'
import { UserLlmUsageLimit } from '#usage/services/facade/user-llm-usage-calculator/user-llm-usage-limit'
import { LlmUsageStore } from '#usage/services/llm-usage/llm-usage-store.service'
import { LlmUsagePeriodCalculator } from '#usage/services/llm-usage-period/llm-usage-period-calculator.service'

/** The open period `firstUsage` started, ten hours before the test clock's now. */
const period = new LlmUsagePeriod({
  startedAt,
  endsAt: DateTime.makeUnsafe('1970-01-01T14:00:00.000Z'),
})

/** The totals of three calls costing $0.51. */
const totals = {
  calls: 3,
  inputTokens: 30,
  outputTokens: 15,
  cacheReadTokens: 300,
  cacheWriteTokens: 60,
  costNanousd: 510_000_000,
}

/** The service over the period and usages' services and a repository that implements only what the case gives. */
const userLlmUsageCalculatorOver = (
  usages: Layer.PartialEffectful<LlmUsageRepository['Service']>,
  limit: Option.Option<LlmUsageLimit>,
) =>
  UserLlmUsageCalculator.layerNoDeps.pipe(
    Layer.provide(LlmUsagePeriodCalculator.layerNoDeps),
    Layer.provide(LlmUsageStore.layerNoDeps),
    Layer.provide([
      Layer.mock(LlmUsageRepository, usages),
      Layer.succeed(UserLlmUsageLimit, limit),
    ]),
  )

describe('UserLlmUsageCalculator', () => {
  describe('getCurrent', () => {
    it.effect.each([
      { name: 'under a limit of $1', limit: Option.some(LlmUsageLimit.make(1_000_000_000)) },
      { name: 'with the limit off', limit: Option.none() },
    ])("is the user's open period and the totals read over its range, $name", ({ limit }) => {
      const wheres = Ref.makeUnsafe<ReadonlyArray<LlmUsageEntitySelectWhere>>([])
      return Effect.gen(function* () {
        const calculator = yield* UserLlmUsageCalculator

        const usage = yield* calculator.getCurrent(user)

        assert.deepStrictEqual(
          usage,
          new UserLlmUsage({
            period,
            totals: new LlmUsageTotals(totals),
            spentNanousd: 510_000_000,
            limit,
          }),
        )
        assert.deepStrictEqual(yield* Ref.get(wheres), [
          {
            userId: user,
            createdAt: {
              gte: DateTime.toDateUtc(period.startedAt),
              lte: DateTime.toDateUtc(period.endsAt),
            },
          },
        ])
      }).pipe(
        Effect.provide(
          userLlmUsageCalculatorOver(
            {
              selectFirst: () => Effect.succeedSome(firstUsage),
              aggregate: (where) =>
                Ref.update(wheres, (all) => Arr.append(all, where)).pipe(Effect.as(totals)),
            },
            limit,
          ),
        ),
      )
    })
  })
})
