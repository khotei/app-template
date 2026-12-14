import { assert, describe, it } from '@effect/vitest'
import { Array as Arr, DateTime, Effect, Layer, Option, pipe, Ref, Struct } from 'effect'

import type { LlmPriceColumns } from '@app-template/kernel/data'
import { epoch, isUuidV7 } from '@app-template/packages/testing'

import { Transaction } from '#testing/usage/usage.test-layer'
import { LlmPriceRepository } from '#usage/data/llm-price.repository'
import { llmPriceDefaults } from '#usage/domain/llm-price.model'
import { ImportLlmPriceService } from '#usage/services/import-llm-price.service'
import { LlmPriceService } from '#usage/services/llm-price.service'

/** Sonnet's price as the page reads it. */
const sonnet = { model: 'claude-sonnet-5-5', ...llmPriceDefaults['claude-sonnet-5-5'] } as const

/** Sonnet's newest row, at the page's price. */
const newest: LlmPriceColumns = {
  id: '0192d4e0-7b3a-7c00-8000-0000000000e1',
  ...sonnet,
  createdAt: DateTime.toDateUtc(DateTime.makeUnsafe('2026-12-01T00:00:00.000Z')),
}

/**
 * The import over the price service, `transaction`, and a repository whose `insert` appends each
 * row to `inserts` and whose `selectOne` finds the last row inserted, else `found`: every price of
 * a case is Sonnet's.
 */
const importLlmPriceServiceOver = (
  found: Option.Option<LlmPriceColumns>,
  inserts: Ref.Ref<ReadonlyArray<LlmPriceColumns>>,
  transaction: Layer.Layer<Transaction> = Transaction.layerTest,
) =>
  ImportLlmPriceService.layerNoDeps.pipe(
    Layer.provide([LlmPriceService.layerNoDeps, transaction]),
    Layer.provide(
      Layer.mock(LlmPriceRepository, {
        selectOne: () =>
          Ref.get(inserts).pipe(
            Effect.map((rows) =>
              pipe(
                Arr.last(rows),
                Option.orElse(() => found),
              ),
            ),
          ),
        insert: (row) => Ref.update(inserts, (all) => Arr.append(all, row)),
      }),
    ),
  )

describe('ImportLlmPriceService', () => {
  it.effect.each([
    {
      name: 'a price of a model with no row',
      found: Option.none<LlmPriceColumns>(),
      price: sonnet,
    },
    {
      name: "a price whose output differs from its model's newest row",
      found: Option.some(newest),
      price: { ...sonnet, outputNanousd: 12_000 },
    },
  ])('import stores and returns $name', ({ found, price }) => {
    const inserts = Ref.makeUnsafe<ReadonlyArray<LlmPriceColumns>>([])
    return Effect.gen(function* () {
      const importer = yield* ImportLlmPriceService

      const imported = yield* importer.import([price])

      const ids = Arr.map(imported, (created) => created.id)
      assert.isTrue(Arr.every(ids, (id) => isUuidV7(id)))
      assert.deepStrictEqual(
        Arr.map(imported, (created) => Struct.omit(created, ['id'])),
        [{ ...price, createdAt: epoch }],
      )
      assert.deepStrictEqual(
        yield* Ref.get(inserts),
        Arr.map(ids, (id) => ({ id, ...price, createdAt: DateTime.toDateUtc(epoch) })),
      )
    }).pipe(Effect.provide(importLlmPriceServiceOver(found, inserts)))
  })

  it.effect("import of a price equal to its model's newest row stores and returns none", () => {
    const inserts = Ref.makeUnsafe<ReadonlyArray<LlmPriceColumns>>([])
    return Effect.gen(function* () {
      const importer = yield* ImportLlmPriceService

      const imported = yield* importer.import([sonnet])

      assert.deepStrictEqual(imported, [])
      assert.deepStrictEqual(yield* Ref.get(inserts), [])
    }).pipe(Effect.provide(importLlmPriceServiceOver(Option.some(newest), inserts)))
  })

  it.effect.each([
    {
      name: 'two equal prices of a model with no row, the first alone',
      found: Option.none<LlmPriceColumns>(),
      prices: [sonnet, sonnet],
      stored: [sonnet],
    },
    {
      name: "a changed price, then one equal to its model's newest row before the import, both",
      found: Option.some(newest),
      prices: [{ ...sonnet, outputNanousd: 12_000 }, sonnet],
      stored: [{ ...sonnet, outputNanousd: 12_000 }, sonnet],
    },
  ])(
    'import compares each price with the rows the earlier ones stored: $name',
    ({ found, prices, stored }) => {
      const inserts = Ref.makeUnsafe<ReadonlyArray<LlmPriceColumns>>([])
      return Effect.gen(function* () {
        const importer = yield* ImportLlmPriceService

        const imported = yield* importer.import(prices)

        assert.deepStrictEqual(
          Arr.map(imported, (created) => Struct.omit(created, ['id', 'createdAt'])),
          stored,
        )
        assert.deepStrictEqual(
          Arr.map(yield* Ref.get(inserts), (row) => Struct.omit(row, ['id', 'createdAt'])),
          stored,
        )
      }).pipe(Effect.provide(importLlmPriceServiceOver(found, inserts)))
    },
  )

  it.effect('import stores its prices inside one transaction', () => {
    const inserts = Ref.makeUnsafe<ReadonlyArray<LlmPriceColumns>>([])
    // Counted at the transaction's open, and at its close once its writes all succeed.
    const counted: Array<number> = []
    const count = Effect.gen(function* () {
      counted.push((yield* Ref.get(inserts)).length)
    })
    return Effect.gen(function* () {
      const importer = yield* ImportLlmPriceService

      yield* importer.import([sonnet, { ...sonnet, outputNanousd: 12_000 }])

      assert.deepStrictEqual(counted, [0, 2])
    }).pipe(
      Effect.provide(
        importLlmPriceServiceOver(Option.none(), inserts, Transaction.layerTestAround(count)),
      ),
    )
  })
})
