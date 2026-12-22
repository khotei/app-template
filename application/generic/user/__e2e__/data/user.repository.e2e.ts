import { assert, describe, it } from '@effect/vitest'
import { DateTime, Effect, Formatter, Layer, Option, Schema } from 'effect'
import { SqlError } from 'effect/sql'

import { DatabaseClientTest } from '@app-template/kernel/data/testing/e2e'
import { assertSchemaEquals } from '@app-template/packages/testing'

import { UserEntity, type UserEntityCredential } from '#user/data/user.entity'
import { UserRepository } from '#user/data/user.repository'

const createdAt = DateTime.toDateUtc(DateTime.makeUnsafe('2026-10-18T00:00:00.123Z'))

const user = (id: string): UserEntity => ({ createdAt, id })

const credential = (hex: string): UserEntityCredential => ({
  hash: hex.repeat(64),
  kind: 'secret',
})

const SelectedUser = Schema.Option(UserEntity)

const UserRepositoryDatabaseTest = UserRepository.layer.pipe(Layer.provide(DatabaseClientTest))

describe('UserRepository', () => {
  it.effect('selects an inserted user back by its id and by its credential', () =>
    Effect.gen(function* () {
      const users = yield* UserRepository
      const ada = user('0192d4e0-7b3a-7c00-8000-000000000010')

      yield* users.insert(ada)
      yield* users.insertCredential({ ...credential('a'), userId: ada.id })
      const byId = yield* users.selectOne({ id: ada.id })
      const byCredential = yield* users.selectOne({ credentials: credential('a') })

      assertSchemaEquals(SelectedUser, byId, Option.some(ada))
      assertSchemaEquals(SelectedUser, byCredential, Option.some(ada))
    }).pipe(Effect.provide(UserRepositoryDatabaseTest)),
  )

  it.effect('selects none for an unknown credential or id', () =>
    Effect.gen(function* () {
      const users = yield* UserRepository
      const ada = user('0192d4e0-7b3a-7c00-8000-000000000011')

      yield* users.insert(ada)
      yield* users.insertCredential({ ...credential('a'), userId: ada.id })
      const byCredential = yield* users.selectOne({ credentials: credential('b') })
      const byId = yield* users.selectOne({
        id: '0192d4e0-7b3a-7c00-8000-000000000019',
      })

      assert.deepStrictEqual(byCredential, Option.none())
      assert.deepStrictEqual(byId, Option.none())
    }).pipe(Effect.provide(UserRepositoryDatabaseTest)),
  )
  it.effect("selects none for an id with another user's credential", () =>
    Effect.gen(function* () {
      const users = yield* UserRepository
      const ada = user('0192d4e0-7b3a-7c00-8000-000000000015')
      const bob = user('0192d4e0-7b3a-7c00-8000-000000000016')

      yield* users.insert(ada)
      yield* users.insertCredential({ ...credential('a'), userId: ada.id })
      yield* users.insert(bob)
      yield* users.insertCredential({ ...credential('b'), userId: bob.id })

      const selected = yield* users.selectOne({ credentials: credential('b'), id: ada.id })

      assert.deepStrictEqual(selected, Option.none())
    }).pipe(Effect.provide(UserRepositoryDatabaseTest)),
  )

  it.effect('dies with a UniqueViolation on a credential another user holds', () =>
    Effect.gen(function* () {
      const users = yield* UserRepository
      const ada = user('0192d4e0-7b3a-7c00-8000-000000000013')
      const bob = user('0192d4e0-7b3a-7c00-8000-000000000014')

      yield* users.insert(ada)
      yield* users.insertCredential({ ...credential('a'), userId: ada.id })
      yield* users.insert(bob)

      const defect = yield* users
        .insertCredential({ ...credential('a'), userId: bob.id })
        .pipe(Effect.catchDefect((defect) => Effect.succeed(defect)))

      assert(
        SqlError.isSqlError(defect),
        `expected a SqlError defect, got ${Formatter.format(defect)}`,
      )
      assert.instanceOf(defect.reason, SqlError.UniqueViolation)
      assert.strictEqual(defect.reason.constraint, 'credentials_pkey')
    }).pipe(Effect.provide(UserRepositoryDatabaseTest)),
  )

  it.effect('accepts a credentials.hash of every hex digit, through its check', () =>
    Effect.gen(function* () {
      const users = yield* UserRepository
      const ada = user('0192d4e0-7b3a-7c00-8000-000000000015')

      yield* users.insert(ada)
      yield* users.insertCredential({
        hash: '0123456789abcdef'.repeat(4),
        kind: 'secret',
        userId: ada.id,
      })
    }).pipe(Effect.provide(UserRepositoryDatabaseTest)),
  )

  it.effect('rejects a credentials.hash that is not lower-case hex, through its check', () =>
    Effect.gen(function* () {
      const users = yield* UserRepository
      const ada = user('0192d4e0-7b3a-7c00-8000-000000000012')

      yield* users.insert(ada)

      const defect = yield* users
        .insertCredential({ hash: 'A'.repeat(64), kind: 'secret', userId: ada.id })
        .pipe(Effect.catchDefect((defect) => Effect.succeed(defect)))

      assert(
        SqlError.isSqlError(defect),
        `expected a SqlError defect, got ${Formatter.format(defect)}`,
      )
      assert.strictEqual(defect.reason._tag, 'ConstraintError')
      assert.include(String(defect.reason.cause), 'credentials_hash_check')
    }).pipe(Effect.provide(UserRepositoryDatabaseTest)),
  )

  it.effect('rejects a credential of a user no row holds, through its key', () =>
    Effect.gen(function* () {
      const users = yield* UserRepository

      const defect = yield* users
        .insertCredential({ ...credential('a'), userId: '0192d4e0-7b3a-7c00-8000-000000000017' })
        .pipe(Effect.catchDefect((defect) => Effect.succeed(defect)))

      assert(
        SqlError.isSqlError(defect),
        `expected a SqlError defect, got ${Formatter.format(defect)}`,
      )
      assert.strictEqual(defect.reason._tag, 'ConstraintError')
      assert.include(String(defect.reason.cause), 'credentials_user_id_users_id_fkey')
    }).pipe(Effect.provide(UserRepositoryDatabaseTest)),
  )
})
