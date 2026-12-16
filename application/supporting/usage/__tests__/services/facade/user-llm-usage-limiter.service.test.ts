import { describe, it } from '@effect/vitest'
import { DateTime, Effect, Layer, Option } from 'effect'

import { assertSchemaEquals } from '@app-template/packages/testing'

import { firstUsage, user } from '#testing/usage/llm-usage.test-fixture'
import { LlmUsageRepository } from '#usage/data/llm-usage.repository'
import {
  LlmUsageLimit,
  LlmUsageLimitReachedError,
} from '#usage/domain/llm-usage-limit/llm-usage-limit.model'
import { UserLlmUsageCalculator } from '#usage/services/facade/user-llm-usage-calculator/user-llm-usage-calculator.service'
import { UserLlmUsageLimit } from '#usage/services/facade/user-llm-usage-calculator/user-llm-usage-limit'
import { UserLlmUsageLimiter } from '#usage/services/facade/user-llm-usage-limiter.service'
import { LlmUsageStore } from '#usage/services/llm-usage/llm-usage-store.service'
import { LlmUsagePeriodCalculator } from '#usage/services/llm-usage-period/llm-usage-period-calculator.service'

/** The totals of a period with no usage. */
const noTotals = {
  calls: 0,
  inputTokens: 0,
  outputTokens: 0,
  cacheReadTokens: 0,
  cacheWriteTokens: 0,
  costNanousd: 0,
}

/** One dollar, in nanousd. */
const oneUsd = LlmUsageLimit.make(1_000_000_000)

/** The service over the calculator, the period and usages' services and a repository that implements only what the case gives. */
const userLlmUsageLimiterOver = (
  usages: Layer.PartialEffectful<LlmUsageRepository['Service']>,
  limit: Option.Option<LlmUsageLimit> = Option.none(),
) =>
  UserLlmUsageLimiter.layerNoDeps.pipe(
    Layer.provide(UserLlmUsageCalculator.layerNoDeps),
    Layer.provide(LlmUsagePeriodCalculator.layerNoDeps),
    Layer.provide(LlmUsageStore.layerNoDeps),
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
            { selectFirst: () => Effect.succeedNone, aggregate: () => Effect.succeed(noTotals) },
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
                selectFirst: () => Effect.succeedSome(firstUsage),
                aggregate: () =>
                  Effect.succeed({
                    calls: 3,
                    inputTokens: 30,
                    outputTokens: 15,
                    cacheReadTokens: 300,
                    cacheWriteTokens: 60,
                    costNanousd: 1_020_000_000,
                  }),
              },
              Option.some(oneUsd),
            ),
          ),
        ),
    )
  })
})
