import { assert, describe, it } from '@effect/vitest'
import { Array as Arr, Effect, Exit, Layer } from 'effect'

import { ada, adaCredential } from '@app-template/domain/user/testing'
import { credentials, DatabaseClient, users as userTable } from '@app-template/kernel/data'
import { DatabaseClientTest } from '@app-template/kernel/data/testing/e2e'

import { UserRepository } from '#user/infra/data/user.repository'
import { RegisterUserUseCase } from '#user/use-cases/register-user.use-case'

const RegisterUserTest = RegisterUserUseCase.layer.pipe(
  Layer.provideMerge(UserRepository.layer),
  Layer.provideMerge(DatabaseClientTest),
)

/** The id of every stored user, and the user each stored credential names. */
const readIds = Effect.gen(function* () {
  const db = yield* DatabaseClient
  const held = yield* db.select().from(credentials)
  const stored = yield* db.select().from(userTable)
  return { holders: Arr.map(held, ({ userId }) => userId), users: Arr.map(stored, ({ id }) => id) }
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
