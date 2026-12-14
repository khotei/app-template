import { assert, describe, it } from '@effect/vitest'
import { DateTime, Effect, Layer, Option, Schema } from 'effect'

import { DatabaseClient, LlmPriceColumns, llmPrices } from '@app-template/kernel/data'
import { DatabaseClientTest } from '@app-template/kernel/data/testing/e2e'
import { assertSchemaEquals } from '@app-template/packages/testing'

import { LlmPriceRepository } from '#usage/data/llm-price.repository'

const RepositoryTest = LlmPriceRepository.layer.pipe(Layer.provideMerge(DatabaseClientTest))

const older: LlmPriceColumns = {
  id: '0192d4e0-7b3a-7c00-8000-0000000000f1',
  model: 'claude-sonnet-5-5',
  inputNanousd: 3_000,
  cacheWriteNanousd: 3_750,
  cacheReadNanousd: 300,
  outputNanousd: 15_000,
  createdAt: DateTime.toDateUtc(DateTime.makeUnsafe('2026-12-01T00:00:00.000Z')),
}

const newer: LlmPriceColumns = {
  id: '0192d4e0-7b3a-7c00-8000-0000000000f2',
  model: 'claude-sonnet-5-5',
  inputNanousd: 2_000,
  cacheWriteNanousd: 2_500,
  cacheReadNanousd: 100,
  outputNanousd: 10_000,
  createdAt: DateTime.toDateUtc(DateTime.makeUnsafe('2026-12-14T00:00:00.123Z')),
}

const haiku: LlmPriceColumns = {
  id: '0192d4e0-7b3a-7c00-8000-0000000000f3',
  model: 'claude-haiku-5-5',
  inputNanousd: 100,
  cacheWriteNanousd: 125,
  cacheReadNanousd: 10,
  outputNanousd: 500,
  createdAt: DateTime.toDateUtc(DateTime.makeUnsafe('2026-12-15T00:00:00.000Z')),
}

const selectPrices = Effect.gen(function* () {
  const db = yield* DatabaseClient
  return yield* db.select().from(llmPrices)
})

describe('LlmPriceRepository', () => {
  it.effect('inserts a price, each column as written', () =>
    Effect.gen(function* () {
      const prices = yield* LlmPriceRepository

      yield* prices.insert(newer)
      const selected = yield* selectPrices

      assertSchemaEquals(Schema.Array(LlmPriceColumns), selected, [newer])
    }).pipe(Effect.provide(RepositoryTest)),
  )

  it.effect(
    "selectOne returns the newest of the model's rows, past another model's newer one",
    () =>
      Effect.gen(function* () {
        const prices = yield* LlmPriceRepository
        yield* prices.insert(newer)
        yield* prices.insert(older)
        yield* prices.insert(haiku)

        const selected = yield* prices.selectOne({ model: 'claude-sonnet-5-5' })

        assertSchemaEquals(Schema.Array(LlmPriceColumns), Option.toArray(selected), [newer])
      }).pipe(Effect.provide(RepositoryTest)),
  )

  it.effect('selectOne of a model no row holds returns none', () =>
    Effect.gen(function* () {
      const prices = yield* LlmPriceRepository
      yield* prices.insert(haiku)

      const selected = yield* prices.selectOne({ model: 'claude-sonnet-5-5' })

      assert.isTrue(Option.isNone(selected))
    }).pipe(Effect.provide(RepositoryTest)),
  )
})
