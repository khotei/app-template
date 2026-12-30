import { assert, describe, it } from '@effect/vitest'
import { Effect, Layer } from 'effect'
import { Spy } from 'effect/testing'

import { ada, adaCredential } from '@app-template/domain/user/testing'
import { ranWith } from '@app-template/packages/testing'

import { UserRepository, type UserWhere } from '#user/infra/data/user.repository'
import { UserReader } from '#user/services/user-reader'

describe('UserReader', () => {
  describe('read', () => {
    it.effect('reads the user by the credential it is handed and returns them', () => {
      const getOne = Spy.effect((_where: UserWhere) => Effect.succeed(ada))
      return Effect.gen(function* () {
        const users = yield* UserReader

        const user = yield* users.read(adaCredential)

        assert.deepStrictEqual(yield* ranWith(getOne), [{ credentials: adaCredential }])
        assert.strictEqual(user, ada)
      }).pipe(
        Effect.provide(
          UserReader.layerNoDeps.pipe(Layer.provide(Layer.mock(UserRepository, { getOne }))),
        ),
      )
    })
  })
})
