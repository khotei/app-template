import { assert, describe, it } from '@effect/vitest'
import { Struct } from 'effect'

import { ada } from '#testing/user/user.test-fixture'
import { UserFactory } from '#user/domain/user/user-factory'

describe('UserFactory.buildUser', () => {
  it('makes a user of the id and time it is handed', () => {
    assert.deepStrictEqual(UserFactory.buildUser(Struct.pick(ada, ['createdAt', 'id'])), ada)
  })
})
