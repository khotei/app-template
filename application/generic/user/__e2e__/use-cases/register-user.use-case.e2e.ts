import { assert, describe, it } from '@effect/vitest'
import { Array as Arr, Effect, Exit, Layer } from 'effect'

import { credentials, DatabaseClient, users as userTable } from '@app-template/kernel/data'
import { DatabaseClientTest } from '@app-template/kernel/data/testing/e2e'
import { DbTransaction } from '@app-template/packages/db'

import { ada, adaCredential } from '#testing/user/user.test-fixture'
import { UserRepository } from '#user/infra/data/user.repository'
import { RegisterUserUseCase } from '#user/use-cases/register-user.use-case'

const RegisterUserTest = RegisterUserUseCase.layerNoDeps.pipe(
  Layer.provide(DbTransaction.layer),
  Layer.provideMerge(UserRepository.layer),
  Layer.provideMerge(DatabaseClientTest),
)

/** The id of every stored user, and the user each stored credential names. */
const readIds = Effect.gen(function* () {
  const db = yield* DatabaseClient
  return {
    holders: Arr.map(yield* db.select().from(credentials), ({ userId }) => userId),
    users: Arr.map(yield* db.select().from(userTable), ({ id }) => id),
  }
})

describe('RegisterUserUseCase', () => {
  describe('register', () => {
    it.effect('of a credential another user holds dies and stores no user', () =>
      Effect.gen(function* () {
        const registrations = yield* RegisterUserUseCase
        const users = yield* UserRepository
        yield* users.insert(ada)
        yield* users.insertCredential({ ...adaCredential, userId: ada.id })

        const exit = yield* registrations.register(adaCredential).pipe(Effect.exit)

        assert.isTrue(Exit.hasDies(exit))
        assert.deepStrictEqual(yield* readIds, { holders: [ada.id], users: [ada.id] })
      }).pipe(Effect.provide(RegisterUserTest)),
    )
  })
})
