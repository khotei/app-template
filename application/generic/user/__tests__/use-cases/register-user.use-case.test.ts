import { assert, describe, it } from '@effect/vitest'
import { Array as Arr, Effect, Layer, Ref } from 'effect'

import { DbTransaction } from '@app-template/packages/db'
import { epoch, isUuidV7 } from '@app-template/packages/testing'

import { adaCredential } from '#testing/user/user.test-fixture'
import { User } from '#user/domain/user/user.model'
import {
  type UserCredentialInsert,
  type UserInsert,
  UserRepository,
} from '#user/infra/data/user.repository'
import { RegisterUserUseCase } from '#user/use-cases/register-user.use-case'

/** A recorder standing in for `UserRepository`: it keeps each write in its order. */
function recordUserWrites() {
  const writes = Ref.makeUnsafe<
    ReadonlyArray<
      | { readonly credential: UserCredentialInsert }
      | { readonly user: ReadonlyArray<UserInsert> | UserInsert }
    >
  >([])
  return {
    mock: {
      insert: <G extends ReadonlyArray<UserInsert> | UserInsert>(given: G) =>
        Ref.update(writes, (all) => Arr.append(all, { user: given })).pipe(Effect.as(given)),
      insertCredential: (credential: UserCredentialInsert) =>
        Ref.update(writes, (all) => Arr.append(all, { credential })),
    },
    writes: Ref.get(writes),
  }
}

const layerRegisterUserUseCaseTest = (users: Layer.PartialEffectful<UserRepository['Service']>) =>
  RegisterUserUseCase.layerNoDeps.pipe(
    Layer.provide([Layer.mock(UserRepository, users), DbTransaction.layerTest]),
  )

describe('RegisterUserUseCase', () => {
  describe('register', () => {
    it.effect(
      'stores a new user with a UUIDv7 id at the clock time, then the credential as theirs, and returns the user',
      () => {
        const users = recordUserWrites()
        return Effect.gen(function* () {
          const registrations = yield* RegisterUserUseCase

          const user = yield* registrations.register(adaCredential)

          assert.isTrue(isUuidV7(user.id))
          assert.deepStrictEqual(user, new User({ createdAt: epoch, id: user.id }))
          assert.deepStrictEqual(yield* users.writes, [
            { user },
            { credential: { ...adaCredential, userId: user.id } },
          ])
        }).pipe(Effect.provide(layerRegisterUserUseCaseTest(users.mock)))
      },
    )

    it.effect('gives each user registered an id of their own', () => {
      const users = recordUserWrites()
      return Effect.gen(function* () {
        const registrations = yield* RegisterUserUseCase

        const first = yield* registrations.register(adaCredential)
        const second = yield* registrations.register(adaCredential)

        assert.notStrictEqual(second.id, first.id)
      }).pipe(Effect.provide(layerRegisterUserUseCaseTest(users.mock)))
    })
  })
})
