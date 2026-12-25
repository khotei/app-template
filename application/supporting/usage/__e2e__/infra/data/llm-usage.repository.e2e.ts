import { assert, describe, it } from '@effect/vitest'
import { Array as Arr, DateTime, Effect, Exit, Layer, Schema } from 'effect'

import { UserId } from '@app-template/application/user/domain'
import { DatabaseClient, EntityOrder, llmUsages, users } from '@app-template/kernel/data'
import { DatabaseClientTest } from '@app-template/kernel/data/testing/e2e'
import { SchemaRowCodec } from '@app-template/packages/schema'
import { assertSchemaEquals } from '@app-template/packages/testing'

import { noTotals } from '#testing/usage/llm-usage.test-fixture'
import { LlmUsageTotals } from '#usage/domain/llm-usage-totals/llm-usage-totals.model'
import { LlmUsage, LlmUsagePurpose } from '#usage/domain/llm-usage/llm-usage.model'
import { LlmUsageId } from '#usage/domain/llm-usage/llm-usage.util'
import { LlmUsageRepository } from '#usage/infra/data/llm-usage.repository'

const RepositoryTest = LlmUsageRepository.layer.pipe(Layer.provideMerge(DatabaseClientTest))

const userId = UserId.make('0192d4e0-7b3a-7c00-8000-0000000000c0')
const strangerId = UserId.make('0192d4e0-7b3a-7c00-8000-0000000000d0')

const at = (iso: string) => DateTime.makeUnsafe(iso)

const answered = new LlmUsage({
  cacheReadTokens: 100,
  cacheWriteTokens: 5,
  costEstimated: false,
  costNanousd: Number.MAX_SAFE_INTEGER,
  createdAt: at('2026-12-13T00:00:00.123Z'),
  id: LlmUsageId.make('0192d4e0-7b3a-7c00-8000-0000000000c1'),
  inputTokens: 10,
  model: 'claude-haiku-5-5',
  outcome: 'max_tokens',
  outputTokens: 20,
  periodStartedAt: at('2026-12-13T00:00:00.123Z'),
  purpose: LlmUsagePurpose.make('title'),
  userId,
})

const timedOut = new LlmUsage({
  ...answered,
  cacheReadTokens: 0,
  cacheWriteTokens: 0,
  costEstimated: true,
  costNanousd: 0,
  id: LlmUsageId.make('0192d4e0-7b3a-7c00-8000-0000000000c2'),
  inputTokens: 0,
  outcome: 'timeout',
  outputTokens: 0,
  purpose: LlmUsagePurpose.make('reply'),
})

/** A usage of a model the app no longer calls. */
const ofGoneModel = new LlmUsage({ ...answered, model: 'claude-sonnet-4-5' })

/** A small usage of the period started at 10:00, an hour into it. */
const laterInPeriod = new LlmUsage({
  ...answered,
  cacheReadTokens: 3,
  cacheWriteTokens: 4,
  costNanousd: 1_000,
  createdAt: at('2026-12-15T11:00:00.000Z'),
  id: LlmUsageId.make('0192d4e0-7b3a-7c00-8000-0000000000c3'),
  inputTokens: 1,
  outputTokens: 2,
  periodStartedAt: at('2026-12-15T10:00:00.000Z'),
})

/** The first usage of that period, at its start. */
const firstInPeriod = new LlmUsage({
  ...laterInPeriod,
  costNanousd: 2_000,
  createdAt: at('2026-12-15T10:00:00.000Z'),
  id: LlmUsageId.make('0192d4e0-7b3a-7c00-8000-0000000000c4'),
})

/** The first usage of the next period, 25 hours after the first began. */
const nextPeriod = new LlmUsage({
  ...laterInPeriod,
  costNanousd: 4_000,
  createdAt: at('2026-12-16T11:00:00.000Z'),
  id: LlmUsageId.make('0192d4e0-7b3a-7c00-8000-0000000000c5'),
  periodStartedAt: at('2026-12-16T11:00:00.000Z'),
})

/** Another user's usage inside the first period's hours. */
const strangers = new LlmUsage({
  ...laterInPeriod,
  id: LlmUsageId.make('0192d4e0-7b3a-7c00-8000-0000000000c6'),
  userId: strangerId,
})

const seedUsers = Effect.gen(function* () {
  const db = yield* DatabaseClient
  const createdAt = DateTime.toDateUtc(DateTime.makeUnsafe(0))
  yield* db.insert(users).values(Arr.map([userId, strangerId], (id) => ({ createdAt, id })))
})

/** Every stored usage, by id. */
const readUsages = Effect.gen(function* () {
  const db = yield* DatabaseClient
  const rows = yield* db.select().from(llmUsages).orderBy(llmUsages.id)
  return yield* SchemaRowCodec.decodeMany(LlmUsage)(rows)
})

describe('LlmUsageRepository', () => {
  describe('insert', () => {
    it.effect.each([
      { name: 'an answered usage at the greatest cost', usage: answered },
      { name: 'a timeout of zero counts', usage: timedOut },
      { name: 'a usage of a model the app no longer calls', usage: ofGoneModel },
    ])('of $name stores it whole and returns it', ({ usage }) =>
      Effect.gen(function* () {
        const usages = yield* LlmUsageRepository
        yield* seedUsers

        const inserted = yield* usages.insert(usage)

        assert.strictEqual(inserted, usage)
        assertSchemaEquals(Schema.Array(LlmUsage), yield* readUsages, [usage])
      }).pipe(Effect.provide(RepositoryTest)),
    )

    it.effect('of a list stores each and returns them in its order', () =>
      Effect.gen(function* () {
        const usages = yield* LlmUsageRepository
        yield* seedUsers

        const inserted = yield* usages.insert([timedOut, answered])

        assert.deepStrictEqual(inserted, [timedOut, answered])
        assertSchemaEquals(Schema.Array(LlmUsage), yield* readUsages, [answered, timedOut])
      }).pipe(Effect.provide(RepositoryTest)),
    )

    it.effect('of an empty list stores nothing and returns none', () =>
      Effect.gen(function* () {
        const usages = yield* LlmUsageRepository

        assert.deepStrictEqual(yield* usages.insert([]), [])
      }).pipe(Effect.provide(RepositoryTest)),
    )

    it.effect('of a list with a usage no user holds dies and stores none of it', () =>
      Effect.gen(function* () {
        const usages = yield* LlmUsageRepository
        const db = yield* DatabaseClient
        yield* db.insert(users).values({
          createdAt: DateTime.toDateUtc(DateTime.makeUnsafe(0)),
          id: userId,
        })

        const exit = yield* usages.insert([answered, strangers]).pipe(Effect.exit)

        assert.isTrue(Exit.hasDies(exit))
        assert.deepStrictEqual(yield* readUsages, [])
      }).pipe(Effect.provide(RepositoryTest)),
    )
  })

  describe('sum', () => {
    it.effect.each([
      {
        name: "the user's usages in the range, past another period's and another user's",
        totals: new LlmUsageTotals({
          cacheReadTokens: 6,
          cacheWriteTokens: 8,
          calls: 2,
          costNanousd: 3_000,
          inputTokens: 2,
          outputTokens: 4,
        }),
        where: {
          createdAt: { from: at('2026-12-15T10:00:00.000Z'), to: at('2026-12-16T10:00:00.000Z') },
          userId,
        },
      },
      {
        name: "every user's usages created from a time, past an earlier one",
        totals: new LlmUsageTotals({
          cacheReadTokens: 9,
          cacheWriteTokens: 12,
          calls: 3,
          costNanousd: 6_000,
          inputTokens: 3,
          outputTokens: 6,
        }),
        where: { createdAt: { from: at('2026-12-15T10:30:00.000Z') } },
      },
      {
        name: 'no usage as zero of each',
        totals: noTotals,
        where: { createdAt: { from: at('2026-12-17T00:00:00.000Z') }, userId },
      },
    ])('totals $name', ({ where, totals }) =>
      Effect.gen(function* () {
        const usages = yield* LlmUsageRepository
        yield* seedUsers
        yield* usages.insert([firstInPeriod, laterInPeriod, nextPeriod, strangers])

        assertSchemaEquals(LlmUsageTotals, yield* usages.sum(where), totals)
      }).pipe(Effect.provide(RepositoryTest)),
    )
  })

  describe('select', () => {
    it.effect.each([
      {
        from: at('2026-12-15T11:00:00.000Z'),
        name: "the earliest usage of the open period, past the earlier period's",
        selected: [nextPeriod],
      },
      {
        from: at('2026-12-15T10:00:00.000Z'),
        name: "the earliest usage of a period, past a later one's and another user's",
        selected: [firstInPeriod],
      },
      { from: at('2026-12-17T00:00:00.000Z'), name: 'none past every usage', selected: [] },
    ])('of one in creation order returns $name', ({ from, selected }) =>
      Effect.gen(function* () {
        const usages = yield* LlmUsageRepository
        yield* seedUsers
        yield* usages.insert([
          nextPeriod,
          laterInPeriod,
          firstInPeriod,
          new LlmUsage({ ...strangers, createdAt: firstInPeriod.createdAt }),
        ])

        const found = yield* usages.select(
          { createdAt: { from }, periodStartedAt: { from }, userId },
          { limit: 1, orderBy: EntityOrder.inCreationOrder },
        )

        assertSchemaEquals(Schema.Array(LlmUsage), found, selected)
      }).pipe(Effect.provide(RepositoryTest)),
    )

    /*
     * The index a user's usages are read by gives creation order with no order asked, so the case
     * above cannot see one left out.
     */
    it.effect('of one newest first returns the latest usage', () =>
      Effect.gen(function* () {
        const usages = yield* LlmUsageRepository
        yield* seedUsers
        yield* usages.insert([firstInPeriod, nextPeriod, laterInPeriod])

        const found = yield* usages.select(
          { userId },
          { limit: 1, orderBy: EntityOrder.buildNewestFirst },
        )

        assertSchemaEquals(Schema.Array(LlmUsage), found, [nextPeriod])
      }).pipe(Effect.provide(RepositoryTest)),
    )
  })
})
