import { describe, it } from '@effect/vitest'
import { DateTime, Effect, Layer, Option } from 'effect'

import { assertSchemaEquals } from '@app-template/packages/testing'

import { firstUsage, noTotals, oneUsd, user } from '#testing/usage/llm-usage.test-fixture'
import { LlmUsageRepository } from '#usage/data/llm-usage.repository'
import {
  type LlmUsageLimit,
  LlmUsageLimitReachedError,
} from '#usage/domain/llm-usage-limit/llm-usage-limit.model'
import { LlmUsageTotals } from '#usage/domain/llm-usage-totals/llm-usage-totals.model'
import { UserLlmUsageCalculator } from '#usage/services/facade/user-llm-usage-calculator/user-llm-usage-calculator.service'
import { UserLlmUsageLimit } from '#usage/services/facade/user-llm-usage-calculator/user-llm-usage-limit'
import { UserLlmUsageLimiter } from '#usage/services/facade/user-llm-usage-limiter.service'
import { LlmUsagePeriodCalculator } from '#usage/services/llm-usage-period/llm-usage-period-calculator.service'

const userLlmUsageLimiterOver = (
  usages: Layer.PartialEffectful<LlmUsageRepository['Service']>,
  limit: Option.Option<LlmUsageLimit> = Option.none(),
) =>
  UserLlmUsageLimiter.layerNoDeps.pipe(
    Layer.provide(UserLlmUsageCalculator.layerNoDeps),
    Layer.provide(LlmUsagePeriodCalculator.layerNoDeps),
    Layer.provide([
      Layer.mock(LlmUsageRepository, usages),
      Layer.succeed(UserLlmUsageLimit, limit),
    ]),
  )

describe('UserLlmUsageLimiter', () => {
  describe('ensureBelowLimit', () => {
    // The repository's mock implements nothing, so a read would die.
    it.effect('of a user under no limit passes, reading no usage', () =>
      Effect.gen(function* () {
        const userUsages = yield* UserLlmUsageLimiter

        yield* userUsages.ensureBelowLimit(user)
      }).pipe(Effect.provide(userLlmUsageLimiterOver({}))),
    )

    it.effect('of a user with no open period passes', () =>
      Effect.gen(function* () {
        const userUsages = yield* UserLlmUsageLimiter

        yield* userUsages.ensureBelowLimit(user)
      }).pipe(
        Effect.provide(
          userLlmUsageLimiterOver(
            { select: () => Effect.succeed([]), sum: () => Effect.succeed(noTotals) },
            Option.some(oneUsd),
          ),
        ),
      ),
    )

    it.effect(
      "of a user who spent their limit in their period fails, renewing at the period's end",
      () =>
        Effect.gen(function* () {
          const userUsages = yield* UserLlmUsageLimiter

          const error = yield* userUsages.ensureBelowLimit(user).pipe(Effect.flip)

          assertSchemaEquals(
            LlmUsageLimitReachedError,
            error,
            new LlmUsageLimitReachedError({
              renewsAt: DateTime.makeUnsafe('1970-01-01T14:00:00.000Z'),
            }),
          )
        }).pipe(
          Effect.provide(
            userLlmUsageLimiterOver(
              {
                select: () => Effect.succeed([firstUsage]),
                sum: () =>
                  Effect.succeed(
                    new LlmUsageTotals({
                      cacheReadTokens: 300,
                      cacheWriteTokens: 60,
                      calls: 3,
                      costNanousd: 1_020_000_000,
                      inputTokens: 30,
                      outputTokens: 15,
                    }),
                  ),
              },
              Option.some(oneUsd),
            ),
          ),
        ),
    )
  })
})
