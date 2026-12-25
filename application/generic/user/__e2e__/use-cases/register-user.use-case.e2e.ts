import { assert, describe, it } from '@effect/vitest'
import { Array as Arr, Effect, Exit, Layer } from 'effect'

import { credentials, DatabaseClient, users } from '@app-template/kernel/data'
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
    users: Arr.map(yield* db.select().from(users), ({ id }) => id),
  }
})

describe('RegisterUserUseCase', () => {
  describe('register', () => {
    it.effect('of a credential another user holds dies and stores no user', () =>
      Effect.gen(function* () {
        const registrations = yield* RegisterUserUseCase
        const repository = yield* UserRepository
        yield* repository.insert(ada)
        yield* repository.insertCredential({ ...adaCredential, userId: ada.id })

        const exit = yield* registrations.register(adaCredential).pipe(Effect.exit)

        assert.isTrue(Exit.hasDies(exit))
        assert.deepStrictEqual(yield* readIds, { holders: [ada.id], users: [ada.id] })
      }).pipe(Effect.provide(RegisterUserTest)),
    )

    it.effect('of two at once with one credential stores one user and dies in the other', () =>
      Effect.gen(function* () {
        const registrations = yield* RegisterUserUseCase

        const register = registrations.register(adaCredential).pipe(Effect.exit)
        const exits = yield* Effect.all([register, register], { concurrency: 'unbounded' })

        const registered = Arr.getSomes(Arr.map(exits, (exit) => Exit.getSuccess(exit)))
        assert.lengthOf(registered, 1)
        const ids = Arr.map(registered, ({ id }) => id)
        assert.deepStrictEqual(yield* readIds, { holders: ids, users: ids })
      }).pipe(Effect.provide(RegisterUserTest)),
    )
  })
})
