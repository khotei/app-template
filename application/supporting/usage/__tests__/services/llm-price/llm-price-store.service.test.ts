import { assert, describe, it } from '@effect/vitest'
import { assertEquals } from '@effect/vitest/utils'
import { Array as Arr, DateTime, Effect, Layer, Ref } from 'effect'

import type { LlmPriceColumns } from '@app-template/kernel/data'
import { epoch, isUuidV7 } from '@app-template/packages/testing'

import type { LlmPriceEntitySet } from '#usage/data/llm-price.entity'
import { LlmPriceRepository } from '#usage/data/llm-price.repository'
import { LlmPrice, llmPriceDefaults } from '#usage/domain/llm-price/llm-price.model'
import { LlmPriceId } from '#usage/domain/llm-price/llm-price.util'
import { LlmPriceStore } from '#usage/services/llm-price/llm-price-store.service'

/** The service over a repository that implements only the methods the case gives; any other dies. */
const llmPriceServiceOver = (prices: Layer.PartialEffectful<LlmPriceRepository['Service']>) =>
  LlmPriceStore.layerNoDeps.pipe(Layer.provide(Layer.mock(LlmPriceRepository, prices)))

const sonnet = { model: 'claude-sonnet-5-5', ...llmPriceDefaults['claude-sonnet-5-5'] } as const

const haiku = { model: 'claude-haiku-5-5', ...llmPriceDefaults['claude-haiku-5-5'] } as const

const createdAt = DateTime.makeUnsafe('2026-12-01T00:00:00.000Z')

/** Sonnet's row, at the page's price. */
const sonnetRow = new LlmPrice({
  id: LlmPriceId.make('0192d4e0-7b3a-7c00-8000-0000000000e1'),
  ...sonnet,
  createdAt,
  updatedAt: createdAt,
})

/** Sonnet's row as the table holds it. */
const sonnetEntity: LlmPriceColumns = {
  ...sonnet,
  id: sonnetRow.id,
  createdAt: DateTime.toDateUtc(createdAt),
  updatedAt: DateTime.toDateUtc(createdAt),
}

describe('LlmPriceStore', () => {
  describe('create', () => {
    // The id's random bits come from `globalThis.crypto`, so the case asserts its form.
    it.effect('inserts the prices in one call, each with a UUIDv7 id at the clock time', () => {
      const inserts = Ref.makeUnsafe<ReadonlyArray<ReadonlyArray<LlmPriceColumns>>>([])
      return Effect.gen(function* () {
        const service = yield* LlmPriceStore

        const created = yield* service.create([sonnet, haiku])

        assert.isTrue(Arr.every(created, (price) => isUuidV7(price.id)))
        assertEquals(
          created,
          Arr.zipWith(
            created,
            [sonnet, haiku],
            ({ id }, price) => new LlmPrice({ id, ...price, createdAt: epoch, updatedAt: epoch }),
          ),
        )
        assert.deepStrictEqual(yield* Ref.get(inserts), [
          Arr.map(created, (price) => ({
            id: price.id,
            model: price.model,
            inputNanousd: price.inputNanousd,
            cacheWriteNanousd: price.cacheWriteNanousd,
            cacheReadNanousd: price.cacheReadNanousd,
            outputNanousd: price.outputNanousd,
            createdAt: DateTime.toDateUtc(epoch),
            updatedAt: DateTime.toDateUtc(epoch),
          })),
        ])
      }).pipe(
        Effect.provide(
          llmPriceServiceOver({
            insert: (rows) => Ref.update(inserts, (all) => Arr.append(all, rows)),
          }),
        ),
      )
    })

    it.effect('of no price inserts nothing', () =>
      Effect.gen(function* () {
        const service = yield* LlmPriceStore

        const created = yield* service.create([])

        assert.deepStrictEqual(created, [])
      }).pipe(Effect.provide(llmPriceServiceOver({}))),
    )
  })

  describe('update', () => {
    it.live(
      "writes each price's four prices and a moved updatedAt under its model, and returns it",
      () => {
        const updates = Ref.makeUnsafe<
          ReadonlyArray<{ readonly set: LlmPriceEntitySet; readonly where: object }>
        >([])
        const changed = { ...sonnet, outputNanousd: 12_000 }
        return Effect.gen(function* () {
          const service = yield* LlmPriceStore

          const updated = yield* service.update([changed])

          const moved = Arr.map(updated, ({ updatedAt }) => updatedAt)
          assert.isTrue(
            Arr.every(moved, (updatedAt) => DateTime.isGreaterThan(updatedAt, createdAt)),
          )
          assertEquals(
            updated,
            Arr.map(moved, (updatedAt) => new LlmPrice({ ...sonnetRow, ...changed, updatedAt })),
          )
          assert.deepStrictEqual(
            yield* Ref.get(updates),
            Arr.map(moved, (updatedAt) => ({
              set: {
                id: sonnetRow.id,
                inputNanousd: 2_000,
                cacheWriteNanousd: 2_500,
                cacheReadNanousd: 100,
                outputNanousd: 12_000,
                updatedAt: DateTime.toDateUtc(updatedAt),
              },
              where: { model: 'claude-sonnet-5-5' },
            })),
          )
        }).pipe(
          Effect.provide(
            llmPriceServiceOver({
              selectOne: () => Effect.succeedSome(sonnetEntity),
              update: (set, where) => Ref.update(updates, (all) => Arr.append(all, { set, where })),
            }),
          ),
        )
      },
    )
  })

  describe('list', () => {
    it.effect('reads every row', () =>
      Effect.gen(function* () {
        const service = yield* LlmPriceStore

        const found = yield* service.list()

        assertEquals(found, [sonnetRow])
      }).pipe(
        Effect.provide(llmPriceServiceOver({ selectMany: () => Effect.succeed([sonnetEntity]) })),
      ),
    )
  })
})
