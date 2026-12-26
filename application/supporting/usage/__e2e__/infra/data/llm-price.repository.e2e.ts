import { assert, describe, it } from '@effect/vitest'
import { Array as Arr, Effect, Exit, Layer, Order, Schema } from 'effect'

import { DatabaseClient, llmPrices } from '@app-template/kernel/data'
import { DatabaseClientTest } from '@app-template/kernel/data/testing/e2e'
import { SchemaRowCodec } from '@app-template/packages/schema'
import { assertSchemaEquals, epoch } from '@app-template/packages/testing'

import { sonnet, storedHaiku, storedSonnet } from '#testing/usage/llm-price.test-fixture'
import { LlmPrice, LlmPriceNotFoundError } from '#usage/domain/llm-price/llm-price.model'
import { LlmPriceId } from '#usage/domain/llm-price/llm-price.util'
import {
  LlmPriceRepository,
  LlmPricesNotUpdatedError,
} from '#usage/infra/data/llm-price.repository'

const RepositoryTest = LlmPriceRepository.layer.pipe(Layer.provideMerge(DatabaseClientTest))

/** The price of a model the app no longer calls. */
const goneOpus = new LlmPrice({
  ...storedSonnet,
  id: LlmPriceId.make('0192d4e0-7b3a-7c00-8000-0000000000e3'),
  model: 'claude-opus-4-1',
})

/** Sonnet's price as stored, each of the four changed by its own amount, and Haiku's, by one. */
const dearerSonnet = new LlmPrice({
  ...storedSonnet,
  cacheReadNanousd: 101,
  cacheWriteNanousd: 2_502,
  inputNanousd: 2_003,
  outputNanousd: 10_004,
})
const dearerHaiku = new LlmPrice({ ...storedHaiku, outputNanousd: 510 })

/** The prices by model, as the repository states no order. */
const sortByModel = Arr.sortWith((price: LlmPrice) => price.model, Order.String)

/** Every stored price, by model. */
const readPrices = Effect.gen(function* () {
  const db = yield* DatabaseClient
  const rows = yield* db.select().from(llmPrices).orderBy(llmPrices.model)
  return yield* SchemaRowCodec.decodeMany(LlmPrice)(rows)
})

describe('LlmPriceRepository', () => {
  describe('insert', () => {
    it.effect('of a price stores it whole and returns it', () =>
      Effect.gen(function* () {
        const prices = yield* LlmPriceRepository

        const inserted = yield* prices.insert(storedSonnet)

        assert.strictEqual(inserted, storedSonnet)
        assertSchemaEquals(Schema.Array(LlmPrice), yield* readPrices, [storedSonnet])
      }).pipe(Effect.provide(RepositoryTest)),
    )

    it.effect('of an empty list stores nothing and returns none', () =>
      Effect.gen(function* () {
        const prices = yield* LlmPriceRepository

        assert.deepStrictEqual(yield* prices.insert([]), [])
      }).pipe(Effect.provide(RepositoryTest)),
    )

    it.effect('of a list with a model that has a price dies and stores none of it', () =>
      Effect.gen(function* () {
        const prices = yield* LlmPriceRepository
        yield* prices.insert(storedSonnet)

        const second = new LlmPrice({ ...storedSonnet, id: goneOpus.id })
        const exit = yield* prices.insert([storedHaiku, second]).pipe(Effect.exit)

        assert.isTrue(Exit.hasDies(exit))
        assertSchemaEquals(Schema.Array(LlmPrice), yield* readPrices, [storedSonnet])
      }).pipe(Effect.provide(RepositoryTest)),
    )
  })

  describe('getOne', () => {
    it.effect("is the price of the model it names, past another model's", () =>
      Effect.gen(function* () {
        const prices = yield* LlmPriceRepository
        yield* prices.insert([storedHaiku, storedSonnet])

        const price = yield* prices.getOne({ model: sonnet.model })

        assertSchemaEquals(LlmPrice, price, storedSonnet)
      }).pipe(Effect.provide(RepositoryTest)),
    )

    it.effect("fails LlmPriceNotFoundError, naming the model, past another model's price", () =>
      Effect.gen(function* () {
        const prices = yield* LlmPriceRepository
        yield* prices.insert(storedHaiku)

        const error = yield* prices.getOne({ model: sonnet.model }).pipe(Effect.flip)

        assert.instanceOf(error, LlmPriceNotFoundError)
        assert.strictEqual(error.model, sonnet.model)
      }).pipe(Effect.provide(RepositoryTest)),
    )
  })

  describe('select', () => {
    it.effect('is every price, that of a model the app no longer calls too', () =>
      Effect.gen(function* () {
        const prices = yield* LlmPriceRepository
        yield* prices.insert([storedSonnet, goneOpus, storedHaiku])

        const selected = yield* prices.select

        assertSchemaEquals(Schema.Array(LlmPrice), sortByModel(selected), [
          storedHaiku,
          goneOpus,
          storedSonnet,
        ])
      }).pipe(Effect.provide(RepositoryTest)),
    )
  })

  describe('update', () => {
    it.effect('writes the four prices and a moved updatedAt on its own row, and returns it', () =>
      Effect.gen(function* () {
        const prices = yield* LlmPriceRepository
        yield* prices.insert([storedHaiku, storedSonnet])

        const written = yield* prices.update(dearerSonnet)

        assertSchemaEquals(LlmPrice, written, new LlmPrice({ ...dearerSonnet, updatedAt: epoch }))
        assertSchemaEquals(Schema.Array(LlmPrice), yield* readPrices, [storedHaiku, written])
      }).pipe(Effect.provide(RepositoryTest)),
    )

    it.effect('of a list writes each its own prices and returns them in its order', () =>
      Effect.gen(function* () {
        const prices = yield* LlmPriceRepository
        yield* prices.insert([storedHaiku, storedSonnet])

        const written = yield* prices.update([dearerSonnet, dearerHaiku])

        assertSchemaEquals(Schema.Array(LlmPrice), written, [
          new LlmPrice({ ...dearerSonnet, updatedAt: epoch }),
          new LlmPrice({ ...dearerHaiku, updatedAt: epoch }),
        ])
        assertSchemaEquals(Schema.Array(LlmPrice), yield* readPrices, sortByModel(written))
      }).pipe(Effect.provide(RepositoryTest)),
    )

    it.effect('of a list writes every price with a row, then dies naming the one with none', () =>
      Effect.gen(function* () {
        const prices = yield* LlmPriceRepository
        yield* prices.insert(storedHaiku)

        const defect = yield* prices
          .update([dearerSonnet, dearerHaiku])
          .pipe(Effect.catchDefect((defect) => Effect.succeed(defect)))

        assert.instanceOf(defect, LlmPricesNotUpdatedError)
        assert.deepStrictEqual(defect.missed, [{ id: dearerSonnet.id }])
        assertSchemaEquals(Schema.Array(LlmPrice), yield* readPrices, [
          new LlmPrice({ ...dearerHaiku, updatedAt: epoch }),
        ])
      }).pipe(Effect.provide(RepositoryTest)),
    )

    it.effect('of a price no row holds dies and writes nothing', () =>
      Effect.gen(function* () {
        const prices = yield* LlmPriceRepository
        yield* prices.insert(storedHaiku)

        const defect = yield* prices
          .update(dearerSonnet)
          .pipe(Effect.catchDefect((defect) => Effect.succeed(defect)))

        assert.instanceOf(defect, LlmPricesNotUpdatedError)
        assert.deepStrictEqual(defect.missed, [{ id: dearerSonnet.id }])
        assertSchemaEquals(Schema.Array(LlmPrice), yield* readPrices, [storedHaiku])
      }).pipe(Effect.provide(RepositoryTest)),
    )
  })
})
