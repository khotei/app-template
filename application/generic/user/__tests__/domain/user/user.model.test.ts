import { assert, describe, it } from '@effect/vitest'
import { Schema } from 'effect'

import { UserSecretHash } from '#user/domain/user/user.model'

const isUserSecretHash = Schema.is(UserSecretHash)

describe('UserSecretHash', () => {
  it('takes 64 lower-case hex digits', () => {
    assert.isTrue(isUserSecretHash('0123456789abcdef'.repeat(4)))
  })

  it.each([
    { name: 'a digit fewer', text: 'a'.repeat(63) },
    { name: 'a digit more', text: 'a'.repeat(65) },
    { name: 'an upper-case digit', text: `${'a'.repeat(63)}A` },
    { name: 'a letter past f', text: `${'a'.repeat(63)}g` },
  ])('refuses $name', ({ text }) => {
    assert.isFalse(isUserSecretHash(text))
  })
})
