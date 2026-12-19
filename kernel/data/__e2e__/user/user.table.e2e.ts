import { eq } from 'drizzle-orm'

import { describe, it } from '@effect/vitest'
import { Effect, Schema } from 'effect'

import { assertSchemaEquals } from '@app-template/packages/testing'

import { DatabaseClient } from '#kernel/data/database.client'
import { CredentialColumns, credentials, users } from '#kernel/data/user/user.table'
import { DatabaseClientTest } from '#testing/data/e2e/database.test-layer'

const userId = '0192d4e0-7b3a-7c00-8000-0000000000e0'

const credential: CredentialColumns = {
  hash: 'a'.repeat(64),
  kind: 'secret',
  userId,
}

describe('credentials', () => {
  it.effect("drops a user's credentials with the user", () =>
    Effect.gen(function* () {
      const db = yield* DatabaseClient
      yield* db.insert(users).values({ createdAt: new Date(0), id: userId })
      yield* db.insert(credentials).values(credential)

      yield* db.delete(users).where(eq(users.id, userId))

      const rows = yield* db.select().from(credentials)
      assertSchemaEquals(Schema.Array(CredentialColumns), rows, [])
    }).pipe(Effect.provide(DatabaseClientTest)),
  )
})
