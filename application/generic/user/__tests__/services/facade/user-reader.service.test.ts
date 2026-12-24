import { assert, describe, it } from '@effect/vitest'
import { Array as Arr, Effect, Layer, Ref } from 'effect'

import { ada, adaCredential } from '#testing/user/user.test-fixture'
import { UserRepository, type UserWhere } from '#user/data/user.repository'
import { UserReader } from '#user/services/facade/user-reader.service'

describe('UserReader', () => {
  describe('read', () => {
    it.effect('reads the user by the credential it is handed and returns them', () => {
      const wheres = Ref.makeUnsafe<ReadonlyArray<UserWhere>>([])
      return Effect.gen(function* () {
        const users = yield* UserReader

        const user = yield* users.read(adaCredential)

        assert.deepStrictEqual(yield* Ref.get(wheres), [{ credentials: adaCredential }])
        assert.strictEqual(user, ada)
      }).pipe(
        Effect.provide(
          UserReader.layerNoDeps.pipe(
            Layer.provide(
              Layer.mock(UserRepository, {
                getOne: (where) =>
                  Ref.update(wheres, (all) => Arr.append(all, where)).pipe(Effect.as(ada)),
              }),
            ),
          ),
        ),
      )
    })
  })
})
