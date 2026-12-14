import { assert, describe, it } from '@effect/vitest'
import { Array as Arr, DateTime, Effect, Exit, Layer, Option, Order, Schema } from 'effect'

import { DatabaseClient, LlmPriceColumns, llmPrices } from '@app-template/kernel/data'
import { DatabaseClientTest } from '@app-template/kernel/data/testing/e2e'
import { assertSchemaEquals } from '@app-template/packages/testing'

import { LlmPriceRepository } from '#usage/data/llm-price.repository'

const RepositoryTest = LlmPriceRepository.layer.pipe(Layer.provideMerge(DatabaseClientTest))

const createdAt = DateTime.toDateUtc(DateTime.makeUnsafe('2026-12-01T00:00:00.000Z'))

const sonnet: LlmPriceColumns = {
  id: '0192d4e0-7b3a-7c00-8000-0000000000f1',
  model: 'claude-sonnet-5-5',
  inputNanousd: 2_000,
  cacheWriteNanousd: 2_500,
  cacheReadNanousd: 100,
  outputNanousd: 10_000,
  createdAt,
  updatedAt: createdAt,
}

const haiku: LlmPriceColumns = {
  id: '0192d4e0-7b3a-7c00-8000-0000000000f2',
  model: 'claude-haiku-5-5',
  inputNanousd: 100,
  cacheWriteNanousd: 125,
  cacheReadNanousd: 10,
  outputNanousd: 500,
  createdAt,
  updatedAt: createdAt,
}

/** Every row, by model, so a case asserts no order the repository leaves undefined. */
const selectPrices = Effect.gen(function* () {
  const db = yield* DatabaseClient
  return yield* db.select().from(llmPrices).orderBy(llmPrices.model)
})

describe('LlmPriceRepository', () => {
  it.effect('inserts the prices, each column as written', () =>
    Effect.gen(function* () {
      const prices = yield* LlmPriceRepository

      yield* prices.insert([sonnet, haiku])
      const selected = yield* selectPrices

      assertSchemaEquals(Schema.Array(LlmPriceColumns), selected, [haiku, sonnet])
    }).pipe(Effect.provide(RepositoryTest)),
  )

  it.effect("selectOne returns the row of the where's model, past another model's", () =>
    Effect.gen(function* () {
      const prices = yield* LlmPriceRepository
      yield* prices.insert([haiku, sonnet])

      const selected = yield* prices.selectOne({ model: 'claude-sonnet-5-5' })

      assertSchemaEquals(Schema.Array(LlmPriceColumns), Option.toArray(selected), [sonnet])
    }).pipe(Effect.provide(RepositoryTest)),
  )

  it.effect('selectOne of a model no row holds returns none', () =>
    Effect.gen(function* () {
      const prices = yield* LlmPriceRepository
      yield* prices.insert([haiku])

      const selected = yield* prices.selectOne({ model: 'claude-sonnet-5-5' })

      assert.isTrue(Option.isNone(selected))
    }).pipe(Effect.provide(RepositoryTest)),
  )

  it.effect('selectMany returns every row', () =>
    Effect.gen(function* () {
      const prices = yield* LlmPriceRepository
      yield* prices.insert([sonnet, haiku])

      const selected = yield* prices.selectMany()

      // By model, as the repository leaves the order undefined.
      assertSchemaEquals(
        Schema.Array(LlmPriceColumns),
        Arr.sort(
          selected,
          Order.mapInput(Order.String, (row: LlmPriceColumns) => row.model),
        ),
        [haiku, sonnet],
      )
    }).pipe(Effect.provide(RepositoryTest)),
  )

  it.effect("update writes the set's prices on its model's row alone", () =>
    Effect.gen(function* () {
      const prices = yield* LlmPriceRepository
      const updatedAt = DateTime.toDateUtc(DateTime.makeUnsafe('2026-12-14T00:00:00.123Z'))
      yield* prices.insert([sonnet, haiku])

      yield* prices.update(
        { id: sonnet.id, inputNanousd: 2_010, updatedAt },
        { model: 'claude-sonnet-5-5' },
      )
      const selected = yield* selectPrices

      assertSchemaEquals(Schema.Array(LlmPriceColumns), selected, [
        haiku,
        { ...sonnet, inputNanousd: 2_010, updatedAt },
      ])
    }).pipe(Effect.provide(RepositoryTest)),
  )

  it.effect('update of a model no row holds dies and writes nothing', () =>
    Effect.gen(function* () {
      const prices = yield* LlmPriceRepository
      yield* prices.insert([haiku])

      const exit = yield* prices
        .update({ inputNanousd: 2_010 }, { model: 'claude-sonnet-5-5' })
        .pipe(Effect.exit)

      assert.isTrue(Exit.hasDies(exit))
      assertSchemaEquals(Schema.Array(LlmPriceColumns), yield* selectPrices, [haiku])
    }).pipe(Effect.provide(RepositoryTest)),
  )
})
