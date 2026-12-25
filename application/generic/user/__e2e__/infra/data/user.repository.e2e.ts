import { createSelectSchema } from 'drizzle-orm/effect-schema'

import { assert, describe, it } from '@effect/vitest'
import { DateTime, Effect, Exit, Layer, Schema } from 'effect'
import { SqlError } from 'effect/sql'

import { credentials, DatabaseClient, users as userTable } from '@app-template/kernel/data'
import { DatabaseClientTest } from '@app-template/kernel/data/testing/e2e'
import { SchemaRowCodec } from '@app-template/packages/schema'
import { assertSchemaEquals } from '@app-template/packages/testing'

import { ada, adaCredential } from '#testing/user/user.test-fixture'
import {
  User,
  type UserCredential,
  UserNotFoundError,
  UserSecretHash,
} from '#user/domain/user/user.model'
import { UserId } from '#user/domain/user/user.util'
import { UserRepository } from '#user/infra/data/user.repository'

const RepositoryTest = UserRepository.layer.pipe(Layer.provideMerge(DatabaseClientTest))

/** Bob, stored a day after Ada, and the credential he holds where a case stores one. */
const bob = new User({
  createdAt: DateTime.add(ada.createdAt, { days: 1 }),
  id: UserId.make('0192d4e0-7b3a-7c00-8000-000000000011'),
})
const bobCredential: UserCredential = {
  ...adaCredential,
  hash: UserSecretHash.make('b'.repeat(64)),
}

/** Every stored user, by id. */
const readUsers = Effect.gen(function* () {
  const db = yield* DatabaseClient
  const rows = yield* db.select().from(userTable).orderBy(userTable.id)
  return yield* SchemaRowCodec.decodeMany(User)(rows)
})

describe('UserRepository', () => {
  describe('insert', () => {
    it.effect('of a user stores it whole and returns it', () =>
      Effect.gen(function* () {
        const users = yield* UserRepository

        const inserted = yield* users.insert(ada)

        assert.strictEqual(inserted, ada)
        assertSchemaEquals(Schema.Array(User), yield* readUsers, [ada])
      }).pipe(Effect.provide(RepositoryTest)),
    )

    it.effect('of a list stores each and returns them in its order', () =>
      Effect.gen(function* () {
        const users = yield* UserRepository

        const inserted = yield* users.insert([bob, ada])

        assert.deepStrictEqual(inserted, [bob, ada])
        assertSchemaEquals(Schema.Array(User), yield* readUsers, [ada, bob])
      }).pipe(Effect.provide(RepositoryTest)),
    )

    it.effect('of an empty list stores nothing and returns none', () =>
      Effect.gen(function* () {
        const users = yield* UserRepository

        assert.deepStrictEqual(yield* users.insert([]), [])
      }).pipe(Effect.provide(RepositoryTest)),
    )

    it.effect('of a list with an id a user has dies and stores none of it', () =>
      Effect.gen(function* () {
        const users = yield* UserRepository
        yield* users.insert(ada)

        const exit = yield* users.insert([bob, ada]).pipe(Effect.exit)

        assert.isTrue(Exit.hasDies(exit))
        assertSchemaEquals(Schema.Array(User), yield* readUsers, [ada])
      }).pipe(Effect.provide(RepositoryTest)),
    )
  })

  describe('insertCredential', () => {
    it.effect('stores the credential with its user and returns nothing', () =>
      Effect.gen(function* () {
        const users = yield* UserRepository
        const db = yield* DatabaseClient
        yield* users.insert(ada)

        const credential = { ...adaCredential, userId: ada.id }
        const answered = yield* users.insertCredential(credential)

        const rows = yield* db.select().from(credentials)
        assert.isUndefined(answered)
        assertSchemaEquals(Schema.Array(createSelectSchema(credentials)), rows, [credential])
      }).pipe(Effect.provide(RepositoryTest)),
    )

    it.effect('dies with a UniqueViolation on a credential another user holds', () =>
      Effect.gen(function* () {
        const users = yield* UserRepository
        yield* users.insert([ada, bob])
        yield* users.insertCredential({ ...adaCredential, userId: ada.id })

        const defect = yield* users
          .insertCredential({ ...adaCredential, userId: bob.id })
          .pipe(Effect.catchDefect((defect) => Effect.succeed(defect)))

        assert(SqlError.isSqlError(defect))
        assert.instanceOf(defect.reason, SqlError.UniqueViolation)
        assert.strictEqual(defect.reason.constraint, 'credentials_pkey')
      }).pipe(Effect.provide(RepositoryTest)),
    )

    it.effect('dies on a credential of a user no row holds, through its key', () =>
      Effect.gen(function* () {
        const users = yield* UserRepository

        const defect = yield* users
          .insertCredential({ ...adaCredential, userId: ada.id })
          .pipe(Effect.catchDefect((defect) => Effect.succeed(defect)))

        assert(SqlError.isSqlError(defect))
        assert.strictEqual(defect.reason._tag, 'ConstraintError')
        assert.include(String(defect.reason.cause), 'credentials_user_id_users_id_fkey')
      }).pipe(Effect.provide(RepositoryTest)),
    )
  })

  describe('getOne', () => {
    it.effect("is the user that holds the credential, past another's", () =>
      Effect.gen(function* () {
        const users = yield* UserRepository
        yield* users.insert([ada, bob])
        yield* users.insertCredential({ ...adaCredential, userId: ada.id })
        yield* users.insertCredential({ ...bobCredential, userId: bob.id })

        const found = yield* users.getOne({ credentials: bobCredential })

        assertSchemaEquals(User, found, bob)
      }).pipe(Effect.provide(RepositoryTest)),
    )

    it.effect("of a credential no user holds fails UserNotFoundError, past another's", () =>
      Effect.gen(function* () {
        const users = yield* UserRepository
        yield* users.insert(ada)
        yield* users.insertCredential({ ...adaCredential, userId: ada.id })

        const error = yield* users.getOne({ credentials: bobCredential }).pipe(Effect.flip)

        assert.instanceOf(error, UserNotFoundError)
        assert.strictEqual(error.message, 'no user holds the credential')
      }).pipe(Effect.provide(RepositoryTest)),
    )
  })
})
