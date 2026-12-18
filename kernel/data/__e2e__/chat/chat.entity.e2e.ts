import { assert, describe, it } from '@effect/vitest'
import { eq, sql } from 'drizzle-orm'
import { Effect, Schema } from 'effect'

import { flipSqlError } from '@app-template/packages/db/testing/e2e'
import { assertSchemaEquals } from '@app-template/packages/testing'

import { ChatColumns, chats } from '#kernel/data/chat/chat.table'
import { DatabaseClient } from '#kernel/data/database.client'
import { users } from '#kernel/data/user/user.table'
import { DatabaseClientTest } from '#testing/data/e2e/database.test-layer'

const userId = '0192d4e0-7b3a-7c00-8000-000000000060'

const chat = {
  id: '0192d4e0-7b3a-7c00-8000-000000000061',
  userId,
  title: null,
  context: null,
  createdAt: new Date('2026-10-18T00:00:00.123Z'),
  updatedAt: new Date('2026-10-18T00:00:01.456Z'),
} satisfies typeof chats.$inferInsert

describe('chats', () => {
  it.effect.each([
    { name: 'trimmed', title: 'Trip' },
    { name: 'of 120 characters', title: 'a'.repeat(120) },
    { name: "ending in U+0085, which JavaScript's trim keeps", title: 'Trip\u0085' },
    { name: 'of 60 characters past U+FFFF, 120 UTF-16 units', title: '\u{1F600}'.repeat(60) },
  ])('accepts a title $name through its check', ({ title }) =>
    Effect.gen(function* () {
      const db = yield* DatabaseClient

      yield* db.insert(users).values({ id: userId, createdAt: new Date(0) })
      yield* db.insert(chats).values({ ...chat, title })
    }).pipe(Effect.provide(DatabaseClientTest)),
  )

  it.effect.each([
    { name: 'empty', title: '' },
    { name: 'untrimmed', title: ' Trip' },
    { name: 'of 121 characters', title: 'a'.repeat(121) },
    { name: 'opening with a tab', title: '\tTrip' },
    { name: 'ending in a no-break space', title: 'Trip\u00a0' },
    { name: 'of 61 characters past U+FFFF, 122 UTF-16 units', title: '\u{1F600}'.repeat(61) },
  ])('refuses a title that is $name through its check', ({ title }) =>
    Effect.gen(function* () {
      const db = yield* DatabaseClient

      yield* db.insert(users).values({ id: userId, createdAt: new Date(0) })
      const error = yield* flipSqlError(db.insert(chats).values({ ...chat, title }))

      assert.strictEqual(error.reason._tag, 'ConstraintError')
      assert.include(String(error.reason.cause), 'chats_title_check')
    }).pipe(Effect.provide(DatabaseClientTest)),
  )

  it.effect.each([
    { name: 'missing its head', document: '{"compacted":"s"}' },
    { name: 'whose head is no UUID', document: '{"compacted":"s","headMessageId":"m1"}' },
    {
      name: 'that is an array of a valid one',
      document: '[{"compacted":"s","headMessageId":"0192d4e0-7b3a-7c00-8000-000000000062"}]',
    },
  ])('refuses a context $name through its check', ({ document }) =>
    Effect.gen(function* () {
      const db = yield* DatabaseClient

      yield* db.insert(users).values({ id: userId, createdAt: new Date(0) })
      const error = yield* flipSqlError(
        db.insert(chats).values({ ...chat, context: sql`${document}::jsonb` }),
      )

      assert.strictEqual(error.reason._tag, 'ConstraintError')
      assert.include(String(error.reason.cause), 'chats_context_check')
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
      yield* db.insert(users).values({ id: userId, createdAt: new Date(0) })
      yield* db.insert(chats).values(chat)

      yield* db.delete(users).where(eq(users.id, userId))

      const rows = yield* db.select().from(chats)
      assertSchemaEquals(Schema.Array(ChatColumns), rows, [])
    }).pipe(Effect.provide(DatabaseClientTest)),
  )
})
