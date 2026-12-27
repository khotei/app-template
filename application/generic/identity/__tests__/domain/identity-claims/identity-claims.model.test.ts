import { assert, describe, it } from '@effect/vitest'

import { IdentityUnknownError } from '#identity/domain/identity-claims/identity-claims.model'

describe('IdentityUnknownError', () => {
  it('says that the request names no known user', () => {
    assert.strictEqual(new IdentityUnknownError().message, 'the request names no known user')
  })
})
