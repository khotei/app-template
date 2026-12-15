import { assert, describe, it } from '@effect/vitest'
import { Array as Arr, DateTime, Effect, Layer, Option, Ref } from 'effect'

import { UserId } from '@app-template/application/user/model'
import type { LlmUsageColumns } from '@app-template/kernel/data'
import { assertSchemaEquals, epoch } from '@app-template/packages/testing'

import type { LlmUsageEntitySelectWhere } from '#usage/data/llm-usage.entity'
import { LlmUsageRepository } from '#usage/data/llm-usage.repository'
import { LlmUsageLimit, LlmUsageLimitReachedError } from '#usage/domain/llm-usage-limit.model'
import { LlmUsagePeriod } from '#usage/domain/llm-usage-period.model'
import { LlmUsageService } from '#usage/services/llm-usage.service'
import { UserLlmUsageService } from '#usage/services/user-llm-usage.service'
import { UserLlmUsageAllowance } from '#usage/services/user-llm-usage-allowance'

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

/** The service over the usages' service and a repository that implements only what the case gives. */
const userLlmUsageServiceOver = (
  usages: Layer.PartialEffectful<LlmUsageRepository['Service']>,
  allowance: Option.Option<LlmUsageLimit> = Option.none(),
) =>
  UserLlmUsageService.layerNoDeps.pipe(
    Layer.provide(LlmUsageService.layerNoDeps),
    Layer.provide([
      Layer.mock(LlmUsageRepository, usages),
      Layer.succeed(UserLlmUsageAllowance, allowance),
    ]),
  )

describe('UserLlmUsageService', () => {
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
    "getCurrentPeriod is $name, read among the user's usages of the last 24 hours",
    ({ first, period }) => {
      const wheres = Ref.makeUnsafe<ReadonlyArray<LlmUsageEntitySelectWhere>>([])
      const openFrom = DateTime.toDateUtc(DateTime.makeUnsafe('1969-12-31T00:00:00.000Z'))
      return Effect.gen(function* () {
        const userUsages = yield* UserLlmUsageService

        const current = yield* userUsages.getCurrentPeriod(user)

        assert.deepStrictEqual(current, period)
        assert.deepStrictEqual(yield* Ref.get(wheres), [
          { userId: user, createdAt: { gte: openFrom }, periodStartedAt: { gte: openFrom } },
        ])
      }).pipe(
        Effect.provide(
          userLlmUsageServiceOver({
            selectFirst: (where) =>
              Ref.update(wheres, (all) => Arr.append(all, where)).pipe(Effect.as(first)),
          }),
        ),
      )
    },
  )

  // The repository's mock implements nothing, so a read would die.
  it.effect('ensureBelowAllowance of a user under no allowance passes, reading no usage', () =>
    Effect.gen(function* () {
      const userUsages = yield* UserLlmUsageService

      yield* userUsages.ensureBelowAllowance(user)
    }).pipe(Effect.provide(userLlmUsageServiceOver({}))),
  )

  it.effect(
    'ensureBelowAllowance of a user with no open period passes, totalling the usages since now',
    () => {
      const wheres = Ref.makeUnsafe<ReadonlyArray<LlmUsageEntitySelectWhere>>([])
      return Effect.gen(function* () {
        const userUsages = yield* UserLlmUsageService

        yield* userUsages.ensureBelowAllowance(user)

        assert.deepStrictEqual(yield* Ref.get(wheres), [
          {
            userId: user,
            createdAt: {
              gte: DateTime.toDateUtc(epoch),
              lte: DateTime.toDateUtc(DateTime.makeUnsafe('1970-01-02T00:00:00.000Z')),
            },
          },
        ])
      }).pipe(
        Effect.provide(
          userLlmUsageServiceOver(
            {
              selectFirst: () => Effect.succeedNone,
              aggregate: (where) =>
                Ref.update(wheres, (all) => Arr.append(all, where)).pipe(Effect.as(noTotals)),
            },
            Option.some(oneUsd),
          ),
        ),
      )
    },
  )

  it.effect(
    "ensureBelowAllowance of a user who spent their allowance in their period fails, renewing at the period's end",
    () => {
      const wheres = Ref.makeUnsafe<ReadonlyArray<LlmUsageEntitySelectWhere>>([])
      return Effect.gen(function* () {
        const userUsages = yield* UserLlmUsageService

        const error = yield* userUsages.ensureBelowAllowance(user).pipe(Effect.flip)

        assertSchemaEquals(
          LlmUsageLimitReachedError,
          error,
          new LlmUsageLimitReachedError({
            renewsAt: DateTime.makeUnsafe('1970-01-01T14:00:00.000Z'),
          }),
        )
        assert.deepStrictEqual(yield* Ref.get(wheres), [
          {
            userId: user,
            createdAt: {
              gte: DateTime.toDateUtc(startedAt),
              lte: DateTime.toDateUtc(DateTime.makeUnsafe('1970-01-01T14:00:00.000Z')),
            },
          },
        ])
      }).pipe(
        Effect.provide(
          userLlmUsageServiceOver(
            {
              selectFirst: () => Effect.succeedSome(firstUsage),
              aggregate: (where) =>
                Ref.update(wheres, (all) => Arr.append(all, where)).pipe(
                  Effect.as({
                    calls: 3,
                    inputTokens: 30,
                    outputTokens: 15,
                    cacheReadTokens: 300,
                    cacheWriteTokens: 60,
                    costNanousd: 1_020_000_000,
                  }),
                ),
            },
            Option.some(oneUsd),
          ),
        ),
      )
    },
  )
})
