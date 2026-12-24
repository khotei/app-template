import { assert, describe, it } from '@effect/vitest'
import { Array as Arr, DateTime, Effect, Exit, Layer, Order, Schema } from 'effect'

import { DatabaseClient, llmPrices } from '@app-template/kernel/data'
import { DatabaseClientTest } from '@app-template/kernel/data/testing/e2e'
import { SchemaRowCodec } from '@app-template/packages/schema'
import { assertSchemaEquals, epoch } from '@app-template/packages/testing'

import { sonnet, storedHaiku, storedSonnet } from '#testing/usage/llm-price.test-fixture'
import { LlmPriceRepository } from '#usage/data/llm-price.repository'
import { LlmPrice, LlmPriceNotFoundError } from '#usage/domain/llm-price/llm-price.model'
import { LlmPriceId } from '#usage/domain/llm-price/llm-price.util'

const RepositoryTest = LlmPriceRepository.layer.pipe(Layer.provideMerge(DatabaseClientTest))

/** The price of a model the app no longer calls. */
const goneOpus = new LlmPrice({
  ...storedSonnet,
  id: LlmPriceId.make('0192d4e0-7b3a-7c00-8000-0000000000e3'),
  model: 'claude-opus-4-1',
})

/** Sonnet's and Haiku's prices as stored, changed. */
const dearerSonnet = new LlmPrice({ ...storedSonnet, inputNanousd: 2_010 })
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

        const selected = yield* prices.select()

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

    it.effect('of a price changed at another time than its where names dies and leaves it', () =>
      Effect.gen(function* () {
        const prices = yield* LlmPriceRepository
        yield* prices.insert(storedSonnet)

        const readEarlier = DateTime.subtract(storedSonnet.updatedAt, { seconds: 1 })
        const exit = yield* prices
          .update(dearerSonnet, { updatedAt: [readEarlier] })
          .pipe(Effect.exit)

        assert.isTrue(Exit.hasDies(exit))
        assertSchemaEquals(Schema.Array(LlmPrice), yield* readPrices, [storedSonnet])
      }).pipe(Effect.provide(RepositoryTest)),
    )
  })
})
