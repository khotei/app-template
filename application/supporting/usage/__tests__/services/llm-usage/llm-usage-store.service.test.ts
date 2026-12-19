import { assert, describe, it } from '@effect/vitest'
import { Array as Arr, DateTime, Effect, Layer, Option, Ref } from 'effect'

import { UserId } from '@app-template/application/user/domain'
import { EntityOrder, type LlmUsageColumns, type SelectOptionsOf } from '@app-template/kernel/data'
import { epoch, isUuidV7 } from '@app-template/packages/testing'

import type { LlmUsageEntitySelectWhere } from '#usage/data/llm-usage.entity'
import { LlmUsageRepository } from '#usage/data/llm-usage.repository'
import { LlmUsageTotals } from '#usage/domain/llm-usage-totals/llm-usage-totals.model'
import { LlmUsage, LlmUsagePurpose } from '#usage/domain/llm-usage/llm-usage.model'
import { LlmUsageId } from '#usage/domain/llm-usage/llm-usage.util'
import { LlmUsageStore } from '#usage/services/llm-usage/llm-usage-store.service'

/** The service over a repository that implements only the methods the case gives; any other dies. */
const llmUsageServiceOver = (usages: Layer.PartialEffectful<LlmUsageRepository['Service']>) =>
  LlmUsageStore.layerNoDeps.pipe(Layer.provide(Layer.mock(LlmUsageRepository, usages)))

const user = UserId.make('0192d4e0-7b3a-7c00-8000-000000000010')

const periodStartedAt = DateTime.makeUnsafe('2026-12-15T10:00:00.000Z')

const periodEndsAt = DateTime.makeUnsafe('2026-12-16T10:00:00.000Z')

/** An answered request's usage, as its meter priced it. */
const usage: typeof LlmUsage.jsonCreate.Type = {
  cacheReadTokens: 100,
  cacheWriteTokens: 20,
  costEstimated: false,
  costNanousd: 130_000,
  inputTokens: 10,
  model: 'claude-sonnet-5-5',
  outcome: 'end_turn',
  outputTokens: 5,
  periodStartedAt,
  purpose: LlmUsagePurpose.make('reply'),
  userId: user,
}

/** That usage as the table holds it. */
const usageRow: LlmUsageColumns = {
  ...usage,
  createdAt: DateTime.toDateUtc(periodStartedAt),
  id: '0192d4e0-7b3a-7c00-8000-0000000000c1',
  periodStartedAt: DateTime.toDateUtc(periodStartedAt),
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
            createdAt: DateTime.toDateUtc(epoch),
            periodStartedAt: DateTime.toDateUtc(periodStartedAt),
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

  describe('sum', () => {
    it.effect("reads the totals of the where's rows, its times as dates", () => {
      const wheres: Array<LlmUsageEntitySelectWhere> = []
      const totals = {
        cacheReadTokens: 200,
        cacheWriteTokens: 40,
        calls: 2,
        costNanousd: 260_000,
        inputTokens: 20,
        outputTokens: 10,
      }
      return Effect.gen(function* () {
        const service = yield* LlmUsageStore

        const summed = yield* service.sum({
          createdAt: { from: periodStartedAt, to: periodEndsAt },
          userId: user,
        })

        assert.deepStrictEqual(summed, new LlmUsageTotals(totals))
        assert.deepStrictEqual(wheres, [
          {
            createdAt: {
              gte: DateTime.toDateUtc(periodStartedAt),
              lte: DateTime.toDateUtc(periodEndsAt),
            },
            userId: user,
          },
        ])
      }).pipe(
        Effect.provide(
          llmUsageServiceOver({
            sum: (where) => Effect.sync(() => void wheres.push(where)).pipe(Effect.as(totals)),
          }),
        ),
      )
    })
  })

  describe('getFirst', () => {
    it.effect.each([
      {
        first: Option.some(
          new LlmUsage({
            ...usage,
            createdAt: periodStartedAt,
            id: LlmUsageId.make(usageRow.id),
          }),
        ),
        name: 'the earliest usage the where selects',
        row: Option.some(usageRow),
      },
      {
        first: Option.some(
          new LlmUsage({
            ...usage,
            createdAt: periodStartedAt,
            id: LlmUsageId.make(usageRow.id),
            model: 'claude-sonnet-4-5',
          }),
        ),
        name: 'a usage of a model the app no longer calls, its model as stored',
        row: Option.some({ ...usageRow, model: 'claude-sonnet-4-5' }),
      },
      { first: Option.none(), name: 'none where it selects none', row: Option.none() },
    ])('returns $name, read in creation order', ({ row, first }) => {
      const reads = Ref.makeUnsafe<
        ReadonlyArray<{ where: LlmUsageEntitySelectWhere; options: SelectOptionsOf<'llmUsages'> }>
      >([])
      return Effect.gen(function* () {
        const service = yield* LlmUsageStore

        const found = yield* service.getFirst({ periodStartedAt: { from: epoch }, userId: user })

        assert.deepStrictEqual(found, first)
        assert.deepStrictEqual(yield* Ref.get(reads), [
          {
            options: { orderBy: EntityOrder.inCreationOrder },
            where: { periodStartedAt: { gte: DateTime.toDateUtc(epoch) }, userId: user },
          },
        ])
      }).pipe(
        Effect.provide(
          llmUsageServiceOver({
            selectOne: (where, options) =>
              Ref.update(reads, (all) => Arr.append(all, { options, where })).pipe(Effect.as(row)),
          }),
        ),
      )
    })
  })
})
