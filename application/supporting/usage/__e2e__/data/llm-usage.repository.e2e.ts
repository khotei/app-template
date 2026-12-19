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
  cacheReadTokens: 100,
  cacheWriteTokens: 5,
  costEstimated: false,
  costNanousd: 9_007_199_254_740_991,
  createdAt: DateTime.toDateUtc(DateTime.makeUnsafe('2026-12-13T00:00:00.123Z')),
  id: '0192d4e0-7b3a-7c00-8000-0000000000c1',
  inputTokens: 10,
  model: 'claude-haiku-5-5',
  outcome: 'max_tokens',
  outputTokens: 20,
  periodStartedAt: DateTime.toDateUtc(DateTime.makeUnsafe('2026-12-13T00:00:00.123Z')),
  purpose: 'title',
  userId,
}

const timedOut: LlmUsageColumns = {
  ...answered,
  cacheReadTokens: 0,
  cacheWriteTokens: 0,
  costEstimated: true,
  costNanousd: 0,
  id: '0192d4e0-7b3a-7c00-8000-0000000000c2',
  inputTokens: 0,
  outcome: 'timeout',
  outputTokens: 0,
  purpose: 'reply',
}

const at = (iso: string) => DateTime.toDateUtc(DateTime.makeUnsafe(iso))

/** A small row of the period started at 10:00, an hour into it. */
const laterInPeriod: LlmUsageColumns = {
  ...answered,
  cacheReadTokens: 3,
  cacheWriteTokens: 4,
  costNanousd: 1_000,
  createdAt: at('2026-12-15T11:00:00.000Z'),
  id: '0192d4e0-7b3a-7c00-8000-0000000000c3',
  inputTokens: 1,
  outputTokens: 2,
  periodStartedAt: at('2026-12-15T10:00:00.000Z'),
}

/** The first row of that period, at its start. */
const firstInPeriod: LlmUsageColumns = {
  ...laterInPeriod,
  costNanousd: 2_000,
  createdAt: at('2026-12-15T10:00:00.000Z'),
  id: '0192d4e0-7b3a-7c00-8000-0000000000c4',
}

/** The first row of the next period, 25 hours after the first began. */
const nextPeriod: LlmUsageColumns = {
  ...laterInPeriod,
  costNanousd: 4_000,
  createdAt: at('2026-12-16T11:00:00.000Z'),
  id: '0192d4e0-7b3a-7c00-8000-0000000000c5',
  periodStartedAt: at('2026-12-16T11:00:00.000Z'),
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
        { createdAt: DateTime.toDateUtc(DateTime.makeUnsafe(0)), id: userId },
        { createdAt: DateTime.toDateUtc(DateTime.makeUnsafe(0)), id: strangerId },
      ])

      yield* usages.insert(usage)
      const selected = yield* selectUsages

      assertSchemaEquals(Schema.Array(LlmUsageColumns), selected, [usage])
    }).pipe(Effect.provide(RepositoryTest)),
  )

  it.effect("sum totals the user's rows the where's range selects, past another period's", () =>
    Effect.gen(function* () {
      const usages = yield* LlmUsageRepository
      const db = yield* DatabaseClient
      yield* db.insert(users).values([
        { createdAt: DateTime.toDateUtc(DateTime.makeUnsafe(0)), id: userId },
        { createdAt: DateTime.toDateUtc(DateTime.makeUnsafe(0)), id: strangerId },
      ])
      yield* Effect.forEach(
        [firstInPeriod, laterInPeriod, nextPeriod, strangers],
        (usage) => usages.insert(usage),
        { discard: true },
      )

      const totals = yield* usages.sum({
        createdAt: { gte: at('2026-12-15T10:00:00.000Z'), lte: at('2026-12-16T10:00:00.000Z') },
        userId,
      })

      assert.deepStrictEqual(totals, {
        cacheReadTokens: 6,
        cacheWriteTokens: 8,
        calls: 2,
        costNanousd: 3_000,
        inputTokens: 2,
        outputTokens: 4,
      })
    }).pipe(Effect.provide(RepositoryTest)),
  )

  it.effect("sum totals every user's rows created since a time, past an earlier row", () =>
    Effect.gen(function* () {
      const usages = yield* LlmUsageRepository
      const db = yield* DatabaseClient
      yield* db.insert(users).values([
        { createdAt: DateTime.toDateUtc(DateTime.makeUnsafe(0)), id: userId },
        { createdAt: DateTime.toDateUtc(DateTime.makeUnsafe(0)), id: strangerId },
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
        cacheReadTokens: 9,
        cacheWriteTokens: 12,
        calls: 3,
        costNanousd: 4_000,
        inputTokens: 3,
        outputTokens: 6,
      })
    }).pipe(Effect.provide(RepositoryTest)),
  )

  it.effect('sum of no rows is zero of each total', () =>
    Effect.gen(function* () {
      const usages = yield* LlmUsageRepository
      const db = yield* DatabaseClient
      yield* db.insert(users).values([
        { createdAt: DateTime.toDateUtc(DateTime.makeUnsafe(0)), id: userId },
        { createdAt: DateTime.toDateUtc(DateTime.makeUnsafe(0)), id: strangerId },
      ])

      const totals = yield* usages.sum({ userId })

      assert.deepStrictEqual(totals, {
        cacheReadTokens: 0,
        cacheWriteTokens: 0,
        calls: 0,
        costNanousd: 0,
        inputTokens: 0,
        outputTokens: 0,
      })
    }).pipe(Effect.provide(RepositoryTest)),
  )

  it.effect.each([
    {
      first: Option.some(nextPeriod),
      from: at('2026-12-15T11:00:00.000Z'),
      name: "the earliest row of the open period, past the earlier period's",
    },
    {
      first: Option.some(firstInPeriod),
      from: at('2026-12-15T10:00:00.000Z'),
      name: "the earliest row of a period, past a later one's",
    },
    { first: Option.none(), from: at('2026-12-17T00:00:00.000Z'), name: 'none past every row' },
  ])('selectOne in creation order returns $name', ({ from, first }) =>
    Effect.gen(function* () {
      const usages = yield* LlmUsageRepository
      const db = yield* DatabaseClient
      yield* db.insert(users).values([
        { createdAt: DateTime.toDateUtc(DateTime.makeUnsafe(0)), id: userId },
        { createdAt: DateTime.toDateUtc(DateTime.makeUnsafe(0)), id: strangerId },
      ])
      yield* Effect.forEach(
        [nextPeriod, laterInPeriod, firstInPeriod],
        (usage) => usages.insert(usage),
        { discard: true },
      )

      const selected = yield* usages.selectOne(
        { createdAt: { gte: from }, periodStartedAt: { gte: from }, userId },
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
