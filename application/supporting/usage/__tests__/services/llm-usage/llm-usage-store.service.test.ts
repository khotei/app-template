import { assert, describe, it } from '@effect/vitest'
import { assertEquals } from '@effect/vitest/utils'
import { Array as Arr, DateTime, Effect, Layer, Option, Ref } from 'effect'

import { UserId } from '@app-template/application/user/domain'
import { EntityOrder, type LlmUsageColumns, type SelectOptionsOf } from '@app-template/kernel/data'
import { epoch, isUuidV7 } from '@app-template/packages/testing'

import type { LlmUsageEntitySelectWhere } from '#usage/data/llm-usage.entity'
import { LlmUsageRepository } from '#usage/data/llm-usage.repository'
import { LlmUsage, LlmUsagePurpose } from '#usage/domain/llm-usage/llm-usage.model'
import { LlmUsageId } from '#usage/domain/llm-usage/llm-usage.util'
import { LlmUsageTotals } from '#usage/domain/llm-usage-totals/llm-usage-totals.model'
import {
  LlmUsageStore,
  type LlmUsageWhere,
} from '#usage/services/llm-usage/llm-usage-store.service'

/** The service over a repository that implements only the methods the case gives; any other dies. */
const llmUsageServiceOver = (usages: Layer.PartialEffectful<LlmUsageRepository['Service']>) =>
  LlmUsageStore.layerNoDeps.pipe(Layer.provide(Layer.mock(LlmUsageRepository, usages)))

const user = UserId.make('0192d4e0-7b3a-7c00-8000-000000000010')

const periodStartedAt = DateTime.makeUnsafe('2026-12-15T10:00:00.000Z')

const periodEndsAt = DateTime.makeUnsafe('2026-12-16T10:00:00.000Z')

/** An answered request's usage, as its meter priced it. */
const usage: typeof LlmUsage.jsonCreate.Type = {
  userId: user,
  purpose: LlmUsagePurpose.make('reply'),
  model: 'claude-sonnet-5-5',
  outcome: 'end_turn',
  inputTokens: 10,
  cacheWriteTokens: 20,
  cacheReadTokens: 100,
  outputTokens: 5,
  costNanousd: 130_000,
  costEstimated: false,
  periodStartedAt,
}

/** That usage as the table holds it. */
const usageRow: LlmUsageColumns = {
  ...usage,
  id: '0192d4e0-7b3a-7c00-8000-0000000000c1',
  periodStartedAt: DateTime.toDateUtc(periodStartedAt),
  createdAt: DateTime.toDateUtc(periodStartedAt),
}

describe('LlmUsageStore', () => {
  describe('create', () => {
    /*
     * The id's random bits come from `globalThis.crypto`, past any `SecureRandom` a test provides,
     * so the case asserts its form, not its value.
     */
    it.effect('inserts the usage as its row', () => {
      const inserts = Ref.makeUnsafe<ReadonlyArray<LlmUsageColumns>>([])
      return Effect.gen(function* () {
        const service = yield* LlmUsageStore

        const created = yield* service.create(usage)

        assert.isTrue(isUuidV7(created.id))
        assert.deepStrictEqual(yield* Ref.get(inserts), [
          {
            id: created.id,
            ...usage,
            periodStartedAt: DateTime.toDateUtc(periodStartedAt),
            createdAt: DateTime.toDateUtc(epoch),
          },
        ])
      }).pipe(
        Effect.provide(
          llmUsageServiceOver({
            insert: (row) => Ref.update(inserts, (all) => Arr.append(all, row)),
          }),
        ),
      )
    })
  })

  describe('aggregate', () => {
    it.effect("reads the totals of the where's rows, its times as dates", () => {
      const wheres: Array<LlmUsageEntitySelectWhere> = []
      const totals = {
        calls: 2,
        inputTokens: 20,
        outputTokens: 10,
        cacheReadTokens: 200,
        cacheWriteTokens: 40,
        costNanousd: 260_000,
      }
      return Effect.gen(function* () {
        const service = yield* LlmUsageStore

        const aggregated = yield* service.aggregate({
          userId: user,
          createdAt: { from: periodStartedAt, to: periodEndsAt },
        })

        assertEquals(aggregated, new LlmUsageTotals(totals))
        assert.deepStrictEqual(wheres, [
          {
            userId: user,
            createdAt: {
              gte: DateTime.toDateUtc(periodStartedAt),
              lte: DateTime.toDateUtc(periodEndsAt),
            },
          },
        ])
      }).pipe(
        Effect.provide(
          llmUsageServiceOver({
            aggregate: (where) =>
              Effect.sync(() => void wheres.push(where)).pipe(Effect.as(totals)),
          }),
        ),
      )
    })
  })

  describe('LlmUsageWhere', () => {
    // `{ createdAt: {} }` would render `WHERE false` and total every user's usages as zero.
    it('refuses at compile time a where with neither a user nor a start', () => {
      // @ts-expect-error every user's usages are read from a time
      const unbounded: LlmUsageWhere = { createdAt: {} }
      void unbounded
    })
  })

  describe('LlmUsageRepository', () => {
    // `{ orderBy: {} }` still compiles and orders nothing.
    it('refuses at compile time a first row read without `orderBy`', () => {
      const readUnordered = (usages: LlmUsageRepository['Service']) => [
        // @ts-expect-error a read without `orderBy` returns any row as the first
        usages.selectOne({ userId: user }),
        // @ts-expect-error an empty options object names no `orderBy` either
        usages.selectOne({ userId: user }, {}),
      ]
      void readUnordered
    })

    // `findFirst` renders `{ userId: {} }` as no condition, so a read would find any user's usage.
    it("refuses at compile time a where whose user is a filter, not the user's id", () => {
      // @ts-expect-error the user is an id
      const anyUser: LlmUsageEntitySelectWhere = { userId: {} }
      void anyUser
    })
  })

  describe('getFirst', () => {
    it.effect.each([
      {
        name: 'the earliest usage the where selects',
        row: Option.some(usageRow),
        first: Option.some(
          new LlmUsage({
            ...usage,
            id: LlmUsageId.make(usageRow.id),
            createdAt: periodStartedAt,
          }),
        ),
      },
      {
        name: 'a usage of a model the app no longer calls, its model as stored',
        row: Option.some({ ...usageRow, model: 'claude-sonnet-4-5' }),
        first: Option.some(
          new LlmUsage({
            ...usage,
            model: 'claude-sonnet-4-5',
            id: LlmUsageId.make(usageRow.id),
            createdAt: periodStartedAt,
          }),
        ),
      },
      { name: 'none where it selects none', row: Option.none(), first: Option.none() },
    ])('returns $name, read in creation order', ({ row, first }) => {
      const reads = Ref.makeUnsafe<
        ReadonlyArray<{ where: LlmUsageEntitySelectWhere; options: SelectOptionsOf<'llmUsages'> }>
      >([])
      return Effect.gen(function* () {
        const service = yield* LlmUsageStore

        const found = yield* service.getFirst({ userId: user, periodStartedAt: { from: epoch } })

        assertEquals(found, first)
        assert.deepStrictEqual(yield* Ref.get(reads), [
          {
            where: { userId: user, periodStartedAt: { gte: DateTime.toDateUtc(epoch) } },
            options: { orderBy: EntityOrder.inCreationOrder },
          },
        ])
      }).pipe(
        Effect.provide(
          llmUsageServiceOver({
            selectOne: (where, options) =>
              Ref.update(reads, (all) => Arr.append(all, { where, options })).pipe(Effect.as(row)),
          }),
        ),
      )
    })
  })
})
