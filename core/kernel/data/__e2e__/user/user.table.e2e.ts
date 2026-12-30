import { eq } from 'drizzle-orm'
import { createSelectSchema } from 'drizzle-orm/effect-schema'

import { assert, describe, it } from '@effect/vitest'
import { Effect, Schema } from 'effect'

import { flipSqlError } from '@app-template/core-packages/db/testing/e2e'
import { assertSchemaEquals } from '@app-template/packages/testing'

import { DatabaseClient } from '#kernel/data/database.client'
import { credentials, users } from '#kernel/data/user/user.table'
import { DatabaseClientTest } from '#testing/data/e2e/database.test-layer'

const userId = '0192d4e0-7b3a-7c00-8000-0000000000e0'

const credential = {
  hash: 'a'.repeat(64),
  kind: 'secret',
  userId,
} satisfies typeof credentials.$inferInsert

describe('credentials', () => {
  it.effect('takes a hash of every lower-case hex digit through its check on hash', () =>
    Effect.gen(function* () {
      const db = yield* DatabaseClient
      yield* db.insert(users).values({ createdAt: new Date(0), id: userId })

      const everyDigit = { ...credential, hash: '0123456789abcdef'.repeat(4) }
      const rows = yield* db.insert(credentials).values(everyDigit).returning()

      assertSchemaEquals(Schema.Array(createSelectSchema(credentials)), rows, [everyDigit])
    }).pipe(Effect.provide(DatabaseClientTest)),
  )

  it.effect.each([
    { hash: 'a'.repeat(63), name: 'a digit short' },
    { hash: 'a'.repeat(65), name: 'a digit long' },
    { hash: `${'a'.repeat(63)}A`, name: 'of an upper-case digit' },
  ])('refuses a hash $name through its check on hash', ({ hash }) =>
    Effect.gen(function* () {
      const db = yield* DatabaseClient
      yield* db.insert(users).values({ createdAt: new Date(0), id: userId })

      const error = yield* flipSqlError(db.insert(credentials).values({ ...credential, hash }))

      assert.strictEqual(error.reason._tag, 'ConstraintError')
      assert.include(String(error.reason.cause), 'credentials_hash_check')
    }).pipe(Effect.provide(DatabaseClientTest)),
  )

  it.effect("drops a user's credentials with the user", () =>
    Effect.gen(function* () {
      const db = yield* DatabaseClient
      yield* db.insert(users).values({ createdAt: new Date(0), id: userId })
      yield* db.insert(credentials).values(credential)

      yield* db.delete(users).where(eq(users.id, userId))

      const rows = yield* db.select().from(credentials)
      assert.lengthOf(rows, 0)
    }).pipe(Effect.provide(DatabaseClientTest)),
  )
})
