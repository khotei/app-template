import { assert, describe, it } from '@effect/vitest'
import { eq } from 'drizzle-orm'
import { Effect } from 'effect'

import { flipSqlError } from '@app-template/packages/db/testing/e2e'

import { DatabaseClient } from '#kernel/data/database.client'
import { type LlmUsageColumns, llmUsages } from '#kernel/data/llm/llm-usage.table'
import { users } from '#kernel/data/user/user.table'
import { DatabaseClientTest } from '#testing/data/e2e/database.test-layer'

const userId = '0192d4e0-7b3a-7c00-8000-0000000000b0'

const answered: LlmUsageColumns = {
  id: '0192d4e0-7b3a-7c00-8000-0000000000b1',
  userId,
  purpose: 'reply',
  outcome: 'end_turn',
  model: 'claude-sonnet-5-5',
  inputTokens: 10,
  outputTokens: 20,
  cacheReadTokens: 100,
  cacheWriteTokens: 5,
  costNanousd: 130_000,
  costEstimated: false,
  periodStartedAt: new Date('2026-12-13T00:00:00.123Z'),
  createdAt: new Date('2026-12-13T00:00:00.123Z'),
}

const insertUser = Effect.gen(function* () {
  const db = yield* DatabaseClient
  yield* db.insert(users).values({ id: userId, createdAt: new Date(0) })
})

const insertUsage = Effect.fnUntraced(function* (row: LlmUsageColumns) {
  const db = yield* DatabaseClient
  return yield* db.insert(llmUsages).values(row)
})

describe('llm_usages', () => {
  it.effect.each([
    { name: 'a negative input count', row: { inputTokens: -1 }, check: 'input_tokens' },
    { name: 'a negative output count', row: { outputTokens: -1 }, check: 'output_tokens' },
    {
      name: 'a negative cache-read count',
      row: { cacheReadTokens: -1 },
      check: 'cache_read_tokens',
    },
    {
      name: 'a negative cache-write count',
      row: { cacheWriteTokens: -1 },
      check: 'cache_write_tokens',
    },
    { name: 'a negative cost', row: { costNanousd: -1 }, check: 'cost_nanousd' },
    {
      name: 'an estimated cost of an answered call',
      row: { costEstimated: true },
      check: 'cost_estimated',
    },
    { name: 'a timeout priced exactly', row: { outcome: 'timeout' }, check: 'cost_estimated' },
    { name: 'an empty purpose', row: { purpose: '' }, check: 'purpose' },
    { name: 'a model the app never called', row: { model: 'claude-opus-1' }, check: 'model' },
  ] as const)('refuses $name through its check on $check', ({ row, check }) =>
    Effect.gen(function* () {
      yield* insertUser
      const error = yield* flipSqlError(insertUsage({ ...answered, ...row }))

      assert.strictEqual(error.reason._tag, 'ConstraintError')
      assert.include(String(error.reason.cause), `llm_usages_${check}_check`)
    }).pipe(Effect.provide(DatabaseClientTest)),
  )

  it.effect('refuses a usage of a user no row holds through its key', () =>
    Effect.gen(function* () {
      const error = yield* flipSqlError(insertUsage(answered))

      assert.strictEqual(error.reason._tag, 'ConstraintError')
      assert.include(String(error.reason.cause), 'llm_usages_user_id_users_id_fkey')
    }).pipe(Effect.provide(DatabaseClientTest)),
  )

  it.effect("refuses a user's delete while a usage names them through its key", () =>
    Effect.gen(function* () {
      const db = yield* DatabaseClient
      yield* insertUser
      yield* insertUsage(answered)

      const error = yield* flipSqlError(db.delete(users).where(eq(users.id, userId)))

      assert.strictEqual(error.reason._tag, 'ConstraintError')
      assert.include(String(error.reason.cause), 'llm_usages_user_id_users_id_fkey')
    }).pipe(Effect.provide(DatabaseClientTest)),
  )

  it.effect('takes a purpose its caller names, which no list of the database holds', () =>
    Effect.gen(function* () {
      yield* insertUser
      yield* insertUsage({ ...answered, purpose: 'translation' })

      const db = yield* DatabaseClient
      const [stored] = yield* db.select({ purpose: llmUsages.purpose }).from(llmUsages)
      assert.strictEqual(stored?.purpose, 'translation')
    }).pipe(Effect.provide(DatabaseClientTest)),
  )
})
