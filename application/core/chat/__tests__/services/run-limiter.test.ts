import { assert, describe, it } from '@effect/vitest'
import { DateTime, Effect, Exit, Layer, Option } from 'effect'
import { Spy, TestClock } from 'effect/testing'

import { LlmUsageGlobalBudgetLimiter } from '@app-template/application/usage'
import { LlmUsageGlobalBudgetReachedError } from '@app-template/application/usage/domain'
import { assertSchemaEquals, ranWith } from '@app-template/packages/testing'

import { RunLimit, RunLimitReachedError } from '#chat/domain/run-limit/run-limit.model'
import type { RunsWhere } from '#chat/infra/data/run.repository'
import { RunLimiter } from '#chat/services/run-limiter'
import {
  BudgetsPassingTest,
  limitReached,
  UsagesPassingTest,
  UsagesRefusingTest,
} from '#testing/chat/chat-limiter.test-fake'
import { overdueAt, owner } from '#testing/chat/chat.test-fixture'
import { layerChatTest } from '#testing/chat/chat.test-layer'

const budgetReached = new LlmUsageGlobalBudgetReachedError({
  renewsAt: DateTime.makeUnsafe('2026-12-17T00:00:00.000Z'),
})

const oneRun = Option.some(RunLimit.make(1))

/** Usage's budget limiter refusing every ask, as at the global budget. */
const BudgetsRefusingTest = Layer.mock(LlmUsageGlobalBudgetLimiter, {
  ensureBelowBudget: Effect.fail(budgetReached),
})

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
          layerChatTest(
            { runs: { count: () => Effect.succeed(0) } },
            { budgets: BudgetsPassingTest, usages: UsagesRefusingTest, userRunLimit: oneRun },
          ),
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
            layerChatTest(
              { runs },
              { budgets: BudgetsRefusingTest, usages: UsagesPassingTest, userRunLimit },
            ),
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
            layerChatTest(
              { runs: { count: () => Effect.succeed(1) } },
              { budgets: BudgetsPassingTest, usages: UsagesPassingTest, userRunLimit: oneRun },
            ),
          ),
        ),
    )

    it.effect('of a user with no Run limit reads no count', () =>
      Effect.gen(function* () {
        const exit = yield* ensureWithinLimits().pipe(Effect.exit)

        assert.isTrue(Exit.isSuccess(exit))
      }).pipe(
        Effect.provide(
          layerChatTest(
            // No `count`: a read of the user's active Runs would die on it.
            { runs: {} },
            { budgets: BudgetsPassingTest, usages: UsagesPassingTest, userRunLimit: Option.none() },
          ),
        ),
      ),
    )

    it.effect("counts the user's active Runs but the overdue ones, passing under the limit", () => {
      const count = Spy.effect((_where: RunsWhere) => Effect.succeed(0))
      return Effect.gen(function* () {
        yield* TestClock.setTime(DateTime.toEpochMillis(overdueAt))

        yield* ensureWithinLimits()

        assert.deepStrictEqual(yield* ranWith(count), [
          {
            status: ['queued', 'started'],
            // 16 minutes before the count, made 17 after `epoch`.
            updatedAt: { from: DateTime.makeUnsafe(60_000) },
            userId: owner,
          },
        ])
      }).pipe(
        Effect.provide(
          layerChatTest(
            { runs: { count } },
            { budgets: BudgetsPassingTest, usages: UsagesPassingTest, userRunLimit: oneRun },
          ),
        ),
      )
    })
  })
})
