import { describe, it } from '@effect/vitest'
import { Effect, Layer, Schema } from 'effect'

import { assertSchemaEquals } from '@app-template/packages/testing'

import { DatabaseClient } from '#kernel/data/database.client'
import { LlmUsageRepository } from '#kernel/data/llm/llm-usage.repository'
import { LlmUsageColumns, llmUsages } from '#kernel/data/llm/llm-usage.table'
import { users } from '#kernel/data/user/user.table'
import { DatabaseClientTest } from '#testing/data/e2e/database.test-layer'

const RepositoryTest = LlmUsageRepository.layer.pipe(Layer.provideMerge(DatabaseClientTest))

const userId = '0192d4e0-7b3a-7c00-8000-0000000000c0'

const answered: LlmUsageColumns = {
  id: '0192d4e0-7b3a-7c00-8000-0000000000c1',
  userId,
  purpose: 'title',
  outcome: 'max_tokens',
  model: 'claude-haiku-5-5',
  inputTokens: 10,
  outputTokens: 20,
  cacheReadTokens: 100,
  cacheWriteTokens: 5,
  costNanousd: 9_007_199_254_740_991,
  costEstimated: false,
  createdAt: new Date('2026-12-13T00:00:00.123Z'),
}

const timedOut: LlmUsageColumns = {
  ...answered,
  id: '0192d4e0-7b3a-7c00-8000-0000000000c2',
  purpose: 'reply',
  outcome: 'timeout',
  inputTokens: 0,
  outputTokens: 0,
  cacheReadTokens: 0,
  cacheWriteTokens: 0,
  costNanousd: 0,
  costEstimated: true,
}

const insertUser = Effect.gen(function* () {
  const db = yield* DatabaseClient
  yield* db.insert(users).values({ id: userId, createdAt: new Date(0) })
})

const selectUsages = Effect.gen(function* () {
  const db = yield* DatabaseClient
  const rows = yield* db.select().from(llmUsages).orderBy(llmUsages.id)
  return yield* Schema.decodeEffect(Schema.Array(LlmUsageColumns))(rows)
})

describe('LlmUsageRepository', () => {
  it.effect('inserts an answered usage and a timeout of zero counts, each column as written', () =>
    Effect.gen(function* () {
      const usages = yield* LlmUsageRepository
      yield* insertUser

      yield* usages.insert(answered)
      yield* usages.insert(timedOut)
      const selected = yield* selectUsages

      assertSchemaEquals(Schema.Array(LlmUsageColumns), selected, [answered, timedOut])
    }).pipe(Effect.provide(RepositoryTest)),
  )
})
