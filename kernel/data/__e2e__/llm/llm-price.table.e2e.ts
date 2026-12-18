import { assert, describe, it } from '@effect/vitest'
import { Effect } from 'effect'

import { flipSqlError } from '@app-template/packages/db/testing/e2e'

import { DatabaseClient } from '#kernel/data/database.client'
import { type LlmPriceColumns, llmPrices } from '#kernel/data/llm/llm-price.table'
import { DatabaseClientTest } from '#testing/data/e2e/database.test-layer'

const sonnet: LlmPriceColumns = {
  id: '0192d4e0-7b3a-7c00-8000-0000000000d1',
  model: 'claude-sonnet-5-5',
  inputNanousd: 2_000,
  cacheWriteNanousd: 2_500,
  cacheReadNanousd: 100,
  outputNanousd: 10_000,
  createdAt: new Date('2026-12-14T00:00:00.123Z'),
  updatedAt: new Date('2026-12-14T00:00:00.123Z'),
}

const insertPrice = Effect.fnUntraced(function* (row: LlmPriceColumns) {
  const db = yield* DatabaseClient
  return yield* db.insert(llmPrices).values(row)
})

describe('llm_prices', () => {
  it.effect.each([
    { name: 'a negative input price', row: { inputNanousd: -1 }, check: 'input_nanousd' },
    {
      name: 'a negative cache-write price',
      row: { cacheWriteNanousd: -1 },
      check: 'cache_write_nanousd',
    },
    {
      name: 'a negative cache-read price',
      row: { cacheReadNanousd: -1 },
      check: 'cache_read_nanousd',
    },
    { name: 'a negative output price', row: { outputNanousd: -1 }, check: 'output_nanousd' },
    { name: 'a model the app never called', row: { model: 'claude-opus-1' }, check: 'model' },
  ] as const)('refuses $name through its check on $check', ({ row, check }) =>
    Effect.gen(function* () {
      const error = yield* flipSqlError(insertPrice({ ...sonnet, ...row }))

      assert.strictEqual(error.reason._tag, 'ConstraintError')
      assert.include(String(error.reason.cause), `llm_prices_${check}_check`)
    }).pipe(Effect.provide(DatabaseClientTest)),
  )

  it.effect('refuses a second row of a model through its unique index', () =>
    Effect.gen(function* () {
      yield* insertPrice(sonnet)

      const error = yield* flipSqlError(
        insertPrice({ ...sonnet, id: '0192d4e0-7b3a-7c00-8000-0000000000d2' }),
      )

      assert.strictEqual(error.reason._tag, 'UniqueViolation')
      assert.include(String(error.reason.cause), 'llm_prices_model_index')
    }).pipe(Effect.provide(DatabaseClientTest)),
  )
})
