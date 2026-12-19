import { assert, describe, it } from '@effect/vitest'
import { DateTime, Effect, Layer, Option, Schema } from 'effect'

import {
  DatabaseClient,
  EntityOrder,
  LlmUsageColumns,
  llmUsages,
  users,
} from '@app-template/kernel/data'
import { DatabaseClientTest } from '@app-template/kernel/data/testing/e2e'
import { assertSchemaEquals } from '@app-template/packages/testing'

import { LlmUsageRepository } from '#usage/data/llm-usage.repository'

const RepositoryTest = LlmUsageRepository.layer.pipe(Layer.provideMerge(DatabaseClientTest))

const userId = '0192d4e0-7b3a-7c00-8000-0000000000c0'

const answered: LlmUsageColumns = {
  id: '0192d4e0-7b3a-7c00-8000-0000000000c1',
  userId,
  purpose: 'title',
  outcome: 'max_tokens',
  model: 'claude-haiku-5-5',
  inputTokens: 10,
  outputTokens: 20,
  cacheReadTokens: 100,
  cacheWriteTokens: 5,
  costNanousd: 9_007_199_254_740_991,
  costEstimated: false,
  periodStartedAt: DateTime.toDateUtc(DateTime.makeUnsafe('2026-12-13T00:00:00.123Z')),
  createdAt: DateTime.toDateUtc(DateTime.makeUnsafe('2026-12-13T00:00:00.123Z')),
}

const timedOut: LlmUsageColumns = {
  ...answered,
  id: '0192d4e0-7b3a-7c00-8000-0000000000c2',
  purpose: 'reply',
  outcome: 'timeout',
  inputTokens: 0,
  outputTokens: 0,
  cacheReadTokens: 0,
  cacheWriteTokens: 0,
  costNanousd: 0,
  costEstimated: true,
}

const at = (iso: string) => DateTime.toDateUtc(DateTime.makeUnsafe(iso))

/** A small row of the period started at 10:00, an hour into it. */
const laterInPeriod: LlmUsageColumns = {
  ...answered,
  id: '0192d4e0-7b3a-7c00-8000-0000000000c3',
  inputTokens: 1,
  outputTokens: 2,
  cacheReadTokens: 3,
  cacheWriteTokens: 4,
  costNanousd: 1_000,
  periodStartedAt: at('2026-12-15T10:00:00.000Z'),
  createdAt: at('2026-12-15T11:00:00.000Z'),
}

/** The first row of that period, at its start. */
const firstInPeriod: LlmUsageColumns = {
  ...laterInPeriod,
  id: '0192d4e0-7b3a-7c00-8000-0000000000c4',
  costNanousd: 2_000,
  createdAt: at('2026-12-15T10:00:00.000Z'),
}

/** The first row of the next period, 25 hours after the first began. */
const nextPeriod: LlmUsageColumns = {
  ...laterInPeriod,
  id: '0192d4e0-7b3a-7c00-8000-0000000000c5',
  costNanousd: 4_000,
  periodStartedAt: at('2026-12-16T11:00:00.000Z'),
  createdAt: at('2026-12-16T11:00:00.000Z'),
}

const strangerId = '0192d4e0-7b3a-7c00-8000-0000000000d0'

/** Another user's row inside the first period's hours. */
const strangers: LlmUsageColumns = {
  ...laterInPeriod,
  id: '0192d4e0-7b3a-7c00-8000-0000000000c6',
  userId: strangerId,
}

const selectUsages = Effect.gen(function* () {
  const db = yield* DatabaseClient
  return yield* db.select().from(llmUsages)
})

describe('LlmUsageRepository', () => {
  it.effect.each([
    { name: 'an answered usage', usage: answered },
    { name: 'a timeout of zero counts', usage: timedOut },
  ])('inserts $name, each column as written', ({ usage }) =>
    Effect.gen(function* () {
      const usages = yield* LlmUsageRepository
      const db = yield* DatabaseClient
      yield* db.insert(users).values([
        { id: userId, createdAt: DateTime.toDateUtc(DateTime.makeUnsafe(0)) },
        { id: strangerId, createdAt: DateTime.toDateUtc(DateTime.makeUnsafe(0)) },
      ])

      yield* usages.insert(usage)
      const selected = yield* selectUsages

      assertSchemaEquals(Schema.Array(LlmUsageColumns), selected, [usage])
    }).pipe(Effect.provide(RepositoryTest)),
  )

  it.effect(
    "aggregate totals the user's rows the where's range selects, past another period's",
    () =>
      Effect.gen(function* () {
        const usages = yield* LlmUsageRepository
        const db = yield* DatabaseClient
        yield* db.insert(users).values([
          { id: userId, createdAt: DateTime.toDateUtc(DateTime.makeUnsafe(0)) },
          { id: strangerId, createdAt: DateTime.toDateUtc(DateTime.makeUnsafe(0)) },
        ])
        yield* Effect.forEach(
          [firstInPeriod, laterInPeriod, nextPeriod, strangers],
          (usage) => usages.insert(usage),
          { discard: true },
        )

        const totals = yield* usages.sum({
          userId,
          createdAt: { gte: at('2026-12-15T10:00:00.000Z'), lte: at('2026-12-16T10:00:00.000Z') },
        })

        assert.deepStrictEqual(totals, {
          calls: 2,
          inputTokens: 2,
          outputTokens: 4,
          cacheReadTokens: 6,
          cacheWriteTokens: 8,
          costNanousd: 3_000,
        })
      }).pipe(Effect.provide(RepositoryTest)),
  )

  it.effect("aggregate totals every user's rows created since a time, past an earlier row", () =>
    Effect.gen(function* () {
      const usages = yield* LlmUsageRepository
      const db = yield* DatabaseClient
      yield* db.insert(users).values([
        { id: userId, createdAt: DateTime.toDateUtc(DateTime.makeUnsafe(0)) },
        { id: strangerId, createdAt: DateTime.toDateUtc(DateTime.makeUnsafe(0)) },
      ])
      yield* Effect.forEach(
        [answered, firstInPeriod, laterInPeriod, strangers],
        (usage) => usages.insert(usage),
        { discard: true },
      )

      const totals = yield* usages.sum({
        createdAt: { gte: at('2026-12-15T10:00:00.000Z') },
      })

      assert.deepStrictEqual(totals, {
        calls: 3,
        inputTokens: 3,
        outputTokens: 6,
        cacheReadTokens: 9,
        cacheWriteTokens: 12,
        costNanousd: 4_000,
      })
    }).pipe(Effect.provide(RepositoryTest)),
  )

  it.effect('aggregate of no rows is zero of each total', () =>
    Effect.gen(function* () {
      const usages = yield* LlmUsageRepository
      const db = yield* DatabaseClient
      yield* db.insert(users).values([
        { id: userId, createdAt: DateTime.toDateUtc(DateTime.makeUnsafe(0)) },
        { id: strangerId, createdAt: DateTime.toDateUtc(DateTime.makeUnsafe(0)) },
      ])

      const totals = yield* usages.sum({ userId })

      assert.deepStrictEqual(totals, {
        calls: 0,
        inputTokens: 0,
        outputTokens: 0,
        cacheReadTokens: 0,
        cacheWriteTokens: 0,
        costNanousd: 0,
      })
    }).pipe(Effect.provide(RepositoryTest)),
  )

  it.effect.each([
    {
      name: "the earliest row of the open period, past the earlier period's",
      from: at('2026-12-15T11:00:00.000Z'),
      first: Option.some(nextPeriod),
    },
    {
      name: "the earliest row of a period, past a later one's",
      from: at('2026-12-15T10:00:00.000Z'),
      first: Option.some(firstInPeriod),
    },
    { name: 'none past every row', from: at('2026-12-17T00:00:00.000Z'), first: Option.none() },
  ])('selectOne in creation order returns $name', ({ from, first }) =>
    Effect.gen(function* () {
      const usages = yield* LlmUsageRepository
      const db = yield* DatabaseClient
      yield* db.insert(users).values([
        { id: userId, createdAt: DateTime.toDateUtc(DateTime.makeUnsafe(0)) },
        { id: strangerId, createdAt: DateTime.toDateUtc(DateTime.makeUnsafe(0)) },
      ])
      yield* Effect.forEach(
        [nextPeriod, laterInPeriod, firstInPeriod],
        (usage) => usages.insert(usage),
        { discard: true },
      )

      const selected = yield* usages.selectOne(
        { userId, createdAt: { gte: from }, periodStartedAt: { gte: from } },
        { orderBy: EntityOrder.inCreationOrder },
      )

      assertSchemaEquals(
        Schema.Array(LlmUsageColumns),
        Option.toArray(selected),
        Option.toArray(first),
      )
    }).pipe(Effect.provide(RepositoryTest)),
  )
})
