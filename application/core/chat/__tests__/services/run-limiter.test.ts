import { assert, describe, it } from '@effect/vitest'
import { Array as Arr, DateTime, Effect, Exit, Layer, Option, Ref } from 'effect'

import {
  LlmUsageGlobalBudgetLimiter,
  type UserLlmUsageLimiter,
} from '@app-template/application/usage'
import { LlmUsageGlobalBudgetReachedError } from '@app-template/application/usage/domain'
import { assertSchemaEquals } from '@app-template/packages/testing'

import { RunLimit, RunLimitReachedError } from '#chat/domain/run-limit/run-limit.model'
import { RunRepository, type RunsWhere } from '#chat/infra/data/run.repository'
import { UserRunLimit } from '#chat/infra/settings/user-run-limit'
import { RunLimiter } from '#chat/services/run-limiter'
import {
  BudgetsPassingTest,
  limitReached,
  UsagesPassingTest,
  UsagesRefusingTest,
} from '#testing/chat/chat-limiter.test-fake'
import { owner } from '#testing/chat/chat.test-fixture'

const budgetReached = new LlmUsageGlobalBudgetReachedError({
  renewsAt: DateTime.makeUnsafe('2026-12-17T00:00:00.000Z'),
})

/** Usage's budget limiter refusing every ask, as at the global budget. */
const BudgetsRefusingTest = Layer.mock(LlmUsageGlobalBudgetLimiter, {
  ensureBelowBudget: () => Effect.fail(budgetReached),
})

const oneRun = Option.some(RunLimit.make(1))

/** The limiter over usage's two limiters, the Runs' repository and the user's Run limit. */
const layerRunLimiterTest = ({
  budgets,
  runs,
  usages,
  userRunLimit,
}: {
  readonly budgets: Layer.Layer<LlmUsageGlobalBudgetLimiter>
  readonly runs: Layer.PartialEffectful<RunRepository['Service']>
  readonly usages: Layer.Layer<UserLlmUsageLimiter>
  readonly userRunLimit: Option.Option<RunLimit>
}) =>
  RunLimiter.layerNoDeps.pipe(
    Layer.provide([
      usages,
      budgets,
      Layer.mock(RunRepository, runs),
      Layer.succeed(UserRunLimit, userRunLimit),
    ]),
  )

const ensureWithinLimits = Effect.fnUntraced(function* () {
  const limiter = yield* RunLimiter
  return yield* limiter.ensureWithinLimits(owner)
})

describe('RunLimiter', () => {
  describe('ensureWithinLimits', () => {
    it.effect('of a user past their spend fails with LlmUsageLimitReachedError', () =>
      Effect.gen(function* () {
        const error = yield* ensureWithinLimits().pipe(Effect.flip)

        assert.strictEqual(error, limitReached)
      }).pipe(
        Effect.provide(
          layerRunLimiterTest({
            budgets: BudgetsPassingTest,
            runs: { count: () => Effect.succeed(0) },
            usages: UsagesRefusingTest,
            userRunLimit: oneRun,
          }),
        ),
      ),
    )

    it.effect.each([
      { name: 'no Run limit set', runs: {}, userRunLimit: Option.none() },
      {
        name: 'a Run limit set and not reached',
        runs: { count: () => Effect.succeed(0) },
        userRunLimit: oneRun,
      },
    ])(
      'past the global budget fails with LlmUsageGlobalBudgetReachedError: $name',
      ({ runs, userRunLimit }) =>
        Effect.gen(function* () {
          const error = yield* ensureWithinLimits().pipe(Effect.flip)

          assert.strictEqual(error, budgetReached)
        }).pipe(
          Effect.provide(
            layerRunLimiterTest({
              budgets: BudgetsRefusingTest,
              runs,
              usages: UsagesPassingTest,
              userRunLimit,
            }),
          ),
        ),
    )

    it.effect(
      'of a user with as many active Runs as their limit fails with RunLimitReachedError',
      () =>
        Effect.gen(function* () {
          const error = yield* ensureWithinLimits().pipe(Effect.flip)

          assertSchemaEquals(
            RunLimitReachedError,
            error,
            new RunLimitReachedError({ userId: owner }),
          )
        }).pipe(
          Effect.provide(
            layerRunLimiterTest({
              budgets: BudgetsPassingTest,
              runs: { count: () => Effect.succeed(1) },
              usages: UsagesPassingTest,
              userRunLimit: oneRun,
            }),
          ),
        ),
    )

    it.effect('of a user with no Run limit reads no count', () =>
      Effect.gen(function* () {
        const exit = yield* ensureWithinLimits().pipe(Effect.exit)

        assert.isTrue(Exit.isSuccess(exit))
      }).pipe(
        Effect.provide(
          layerRunLimiterTest({
            budgets: BudgetsPassingTest,
            // No `count`: a read of the user's active Runs would die on it.
            runs: {},
            usages: UsagesPassingTest,
            userRunLimit: Option.none(),
          }),
        ),
      ),
    )

    it.effect("counts the user's active Runs, passing under the limit", () => {
      const wheres = Ref.makeUnsafe<ReadonlyArray<RunsWhere>>([])
      return Effect.gen(function* () {
        yield* ensureWithinLimits()

        assert.deepStrictEqual(yield* Ref.get(wheres), [
          { status: ['queued', 'started'], userId: owner },
        ])
      }).pipe(
        Effect.provide(
          layerRunLimiterTest({
            budgets: BudgetsPassingTest,
            runs: {
              count: (where) =>
                Ref.update(wheres, (all) => Arr.append(all, where)).pipe(Effect.as(0)),
            },
            usages: UsagesPassingTest,
            userRunLimit: oneRun,
          }),
        ),
      )
    })
  })
})
