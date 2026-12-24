import { assert, describe, it } from '@effect/vitest'
import { DateTime, Effect, Option } from 'effect'

import { epoch, isUuidV7 } from '@app-template/packages/testing'

import { layerUserTest } from '#testing/user/user.test-layer'
import type { UserEntityWhere } from '#user/data/user.entity'
import {
  User,
  type UserCredential,
  UserNotFoundError,
  UserSecretHash,
} from '#user/domain/user/user.model'
import { UserId } from '#user/domain/user/user.util'
import { UserStore } from '#user/services/facade/user-store.service'

const storedUser = {
  createdAt: DateTime.toDateUtc(epoch),
  id: UserId.make('0192d4e0-7b3a-7c00-8000-000000000010'),
}

const credential: UserCredential = {
  hash: UserSecretHash.make('a'.repeat(64)),
  kind: 'secret',
}

describe('UserStore', () => {
  describe('getOne', () => {
    it.effect('reads the user by the credential it holds and answers it', () => {
      const wheres: Array<UserEntityWhere> = []
      return Effect.gen(function* () {
        const users = yield* UserStore

        const user = yield* users.getOne({ credentials: credential })

        assert.deepStrictEqual(wheres, [{ credentials: credential }])
        assert.deepStrictEqual(user, new User({ createdAt: epoch, id: storedUser.id }))
      }).pipe(
        Effect.provide(
          layerUserTest({
            selectOne: (where) =>
              Effect.sync(() => wheres.push(where)).pipe(Effect.as(Option.some(storedUser))),
          }),
        ),
      )
    })

    it.effect('of a credential no user holds fails UserNotFoundError', () =>
      Effect.gen(function* () {
        const users = yield* UserStore

        const error = yield* users.getOne({ credentials: credential }).pipe(Effect.flip)

        assert.instanceOf(error, UserNotFoundError)
      }).pipe(Effect.provide(layerUserTest({ selectOne: () => Effect.succeedNone }))),
    )
  })

  describe('create', () => {
    it.effect(
      'stores a new user with a UUIDv7 id at the clock time, then its credential, and answers the user',
      () => {
        const writes: Array<{
          readonly method: 'insert' | 'insertCredential'
          readonly row: unknown
        }> = []
        return Effect.gen(function* () {
          const users = yield* UserStore

          const user = yield* users.create(credential)

          assert.isTrue(isUuidV7(user.id))
          assert.deepStrictEqual(writes, [
            { method: 'insert', row: { createdAt: DateTime.toDateUtc(epoch), id: user.id } },
            { method: 'insertCredential', row: { ...credential, userId: user.id } },
          ])
        }).pipe(
          Effect.provide(
            layerUserTest({
              insert: (row) => Effect.sync(() => void writes.push({ method: 'insert', row })),
              insertCredential: (row) =>
                Effect.sync(() => void writes.push({ method: 'insertCredential', row })),
            }),
          ),
        )
      },
    )
  })
})
