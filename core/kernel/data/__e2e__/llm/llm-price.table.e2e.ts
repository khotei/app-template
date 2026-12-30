import { createSelectSchema } from 'drizzle-orm/effect-schema'

import { assert, describe, it } from '@effect/vitest'
import { Effect, Schema } from 'effect'

import { flipSqlError } from '@app-template/core-packages/db/testing/e2e'
import { assertSchemaEquals } from '@app-template/packages/testing'

import { DatabaseClient } from '#kernel/data/database.client'
import { llmPrices } from '#kernel/data/llm/llm-price.table'
import { DatabaseClientTest } from '#testing/data/e2e/database.test-layer'

const sonnet = {
  cacheReadNanousd: 100,
  cacheWriteNanousd: 2_500,
  createdAt: new Date('2026-12-14T00:00:00.123Z'),
  id: '0192d4e0-7b3a-7c00-8000-0000000000d1',
  inputNanousd: 2_000,
  model: 'claude-sonnet-5-5',
  outputNanousd: 10_000,
  updatedAt: new Date('2026-12-14T00:00:00.123Z'),
} satisfies typeof llmPrices.$inferInsert

describe('llm_prices', () => {
  it.effect('takes a price of zero in each column through its four checks', () =>
    Effect.gen(function* () {
      const db = yield* DatabaseClient
      const free = {
        ...sonnet,
        cacheReadNanousd: 0,
        cacheWriteNanousd: 0,
        inputNanousd: 0,
        outputNanousd: 0,
      }

      const rows = yield* db.insert(llmPrices).values(free).returning()

      assertSchemaEquals(Schema.Array(createSelectSchema(llmPrices)), rows, [free])
    }).pipe(Effect.provide(DatabaseClientTest)),
  )

  it.effect.each([
    { check: 'input_nanousd', name: 'a negative input price', row: { inputNanousd: -1 } },
    {
      check: 'cache_write_nanousd',
      name: 'a negative cache-write price',
      row: { cacheWriteNanousd: -1 },
    },
    {
      check: 'cache_read_nanousd',
      name: 'a negative cache-read price',
      row: { cacheReadNanousd: -1 },
    },
    { check: 'output_nanousd', name: 'a negative output price', row: { outputNanousd: -1 } },
  ] as const)('refuses $name through its check on $check', ({ row, check }) =>
    Effect.gen(function* () {
      const db = yield* DatabaseClient

      const error = yield* flipSqlError(db.insert(llmPrices).values({ ...sonnet, ...row }))

      assert.strictEqual(error.reason._tag, 'ConstraintError')
      assert.include(String(error.reason.cause), `llm_prices_${check}_check`)
    }).pipe(Effect.provide(DatabaseClientTest)),
  )

  it.effect('refuses a second row of a model through its unique constraint', () =>
    Effect.gen(function* () {
      const db = yield* DatabaseClient
      yield* db.insert(llmPrices).values(sonnet)

      const error = yield* flipSqlError(
        db.insert(llmPrices).values({ ...sonnet, id: '0192d4e0-7b3a-7c00-8000-0000000000d2' }),
      )

      assert.strictEqual(error.reason._tag, 'UniqueViolation')
      assert.include(String(error.reason.cause), 'llm_prices_model_unique')
    }).pipe(Effect.provide(DatabaseClientTest)),
  )
})
