import { eq } from 'drizzle-orm'

import { assert, describe, it } from '@effect/vitest'
import { Effect, Schema } from 'effect'

import { flipSqlError } from '@app-template/packages/db/testing/e2e'
import { assertSchemaEquals } from '@app-template/packages/testing'

import { ChatColumns, chats } from '#kernel/data/chat/chat.table'
import { DatabaseClient } from '#kernel/data/database.client'
import { users } from '#kernel/data/user/user.table'
import { DatabaseClientTest } from '#testing/data/e2e/database.test-layer'

const userId = '0192d4e0-7b3a-7c00-8000-000000000060'

const chat = {
  context: null,
  createdAt: new Date('2026-10-18T00:00:00.123Z'),
  id: '0192d4e0-7b3a-7c00-8000-000000000061',
  title: null,
  updatedAt: new Date('2026-10-18T00:00:01.456Z'),
  userId,
} satisfies typeof chats.$inferInsert

describe('chats', () => {
  it.effect('accepts a trimmed title through its check', () =>
    Effect.gen(function* () {
      const db = yield* DatabaseClient

      yield* db.insert(users).values({ createdAt: new Date(0), id: userId })
      yield* db.insert(chats).values({ ...chat, title: 'Trip' })
    }).pipe(Effect.provide(DatabaseClientTest)),
  )

  it.effect.each([
    { name: 'empty', title: '' },
    { name: 'untrimmed', title: ' Trip' },
  ])('refuses a title that is $name through its check', ({ title }) =>
    Effect.gen(function* () {
      const db = yield* DatabaseClient

      yield* db.insert(users).values({ createdAt: new Date(0), id: userId })
      const error = yield* flipSqlError(db.insert(chats).values({ ...chat, title }))

      assert.strictEqual(error.reason._tag, 'ConstraintError')
      assert.include(String(error.reason.cause), 'chats_title_check')
    }).pipe(Effect.provide(DatabaseClientTest)),
  )

  it.effect('refuses a chat of a user no row holds through its key', () =>
    Effect.gen(function* () {
      const db = yield* DatabaseClient

      const error = yield* flipSqlError(db.insert(chats).values(chat))

      assert.strictEqual(error.reason._tag, 'ConstraintError')
      assert.include(String(error.reason.cause), 'chats_user_id_users_id_fkey')
    }).pipe(Effect.provide(DatabaseClientTest)),
  )

  it.effect("drops a user's chats with the user", () =>
    Effect.gen(function* () {
      const db = yield* DatabaseClient
      yield* db.insert(users).values({ createdAt: new Date(0), id: userId })
      yield* db.insert(chats).values(chat)

      yield* db.delete(users).where(eq(users.id, userId))

      const rows = yield* db.select().from(chats)
      assertSchemaEquals(Schema.Array(ChatColumns), rows, [])
    }).pipe(Effect.provide(DatabaseClientTest)),
  )
})
