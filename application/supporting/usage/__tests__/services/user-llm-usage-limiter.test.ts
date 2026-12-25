import { describe, it } from '@effect/vitest'
import { DateTime, Effect, Layer, Option } from 'effect'

import { assertSchemaEquals } from '@app-template/packages/testing'

import { firstUsage, noTotals, oneUsd, user } from '#testing/usage/llm-usage.test-fixture'
import {
  type LlmUsageLimit,
  LlmUsageLimitReachedError,
} from '#usage/domain/llm-usage-limit/llm-usage-limit.model'
import { LlmUsageTotals } from '#usage/domain/llm-usage-totals/llm-usage-totals.model'
import { LlmUsageRepository } from '#usage/infra/data/llm-usage.repository'
import { UserLlmUsageLimit } from '#usage/infra/settings/user-llm-usage-limit'
import { LlmUsagePeriodCalculator } from '#usage/services/llm-usage-period-calculator'
import { UserLlmUsageCalculator } from '#usage/services/user-llm-usage-calculator'
import { UserLlmUsageLimiter } from '#usage/services/user-llm-usage-limiter'

const layerUserLlmUsageLimiterTest = (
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
      }).pipe(Effect.provide(layerUserLlmUsageLimiterTest({}))),
    )

    it.effect('of a user with no open period passes', () =>
      Effect.gen(function* () {
        const userUsages = yield* UserLlmUsageLimiter

        yield* userUsages.ensureBelowLimit(user)
      }).pipe(
        Effect.provide(
          layerUserLlmUsageLimiterTest(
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
            layerUserLlmUsageLimiterTest(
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
