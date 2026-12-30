import { assert, describe, it } from '@effect/vitest'
import { DateTime, Effect, Layer, Option } from 'effect'
import { Spy } from 'effect/testing'

import {
  type LlmUsageLimit,
  LlmUsagePeriod,
  LlmUsageTotals,
  UserLlmUsage,
} from '@app-template/domain/usage'
import { firstUsage, oneUsd, startedAt, user } from '@app-template/domain/usage/testing'
import type { UserId } from '@app-template/domain/user'
import { ranWith } from '@app-template/packages/testing'

import { recordLlmUsageSums } from '#testing/usage/llm-usage-repository.test-fake'
import { LlmUsageRepository } from '#usage/infra/data/llm-usage.repository'
import { UserLlmUsageLimit } from '#usage/infra/settings/user-llm-usage-limit'
import { LlmUsagePeriodCalculator } from '#usage/services/llm-usage-period-calculator'
import { UserLlmUsageCalculator } from '#usage/services/user-llm-usage-calculator'

/** The open period `firstUsage` started, ten hours before the test clock's now. */
const period = new LlmUsagePeriod({
  endsAt: DateTime.makeUnsafe('1970-01-01T14:00:00.000Z'),
  startedAt,
})

/** The totals of three calls costing $0.51. */
const totals = new LlmUsageTotals({
  cacheReadTokens: 300,
  cacheWriteTokens: 60,
  calls: 3,
  costNanousd: 510_000_000,
  inputTokens: 30,
  outputTokens: 15,
})

const layerUserLlmUsageCalculatorTest = (
  usages: Layer.PartialEffectful<LlmUsageRepository['Service']>,
  limit: Option.Option<LlmUsageLimit>,
) =>
  UserLlmUsageCalculator.layerNoDeps.pipe(
    Layer.provide(LlmUsagePeriodCalculator.layerNoDeps),
    Layer.provide([
      Layer.mock(LlmUsageRepository, usages),
      Layer.succeed(UserLlmUsageLimit, limit),
    ]),
  )

describe('UserLlmUsageCalculator', () => {
  describe('getCurrent', () => {
    it.effect.each([
      { limit: Option.some(oneUsd), name: 'under a limit of $1' },
      { limit: Option.none(), name: 'with the limit off' },
    ])("is the user's open period and the totals read over its range, $name", ({ limit }) => {
      const usages = recordLlmUsageSums(totals)
      const readFor = Spy.effect((_userId: UserId) => Effect.succeed([firstUsage]))
      return Effect.gen(function* () {
        const calculator = yield* UserLlmUsageCalculator

        const usage = yield* calculator.getCurrent(user)

        assert.deepStrictEqual(
          usage,
          new UserLlmUsage({
            limit,
            period,
            spentNanousd: 510_000_000,
            totals,
          }),
        )
        assert.deepStrictEqual(yield* ranWith(readFor), [user])
        assert.deepStrictEqual(yield* usages.sums, [
          {
            createdAt: {
              from: period.startedAt,
              to: period.endsAt,
            },
            userId: user,
          },
        ])
      }).pipe(
        Effect.provide(
          layerUserLlmUsageCalculatorTest(
            {
              ...usages.mock,
              select: ({ userId }) => readFor(userId),
            },
            limit,
          ),
        ),
      )
    })
  })
})
