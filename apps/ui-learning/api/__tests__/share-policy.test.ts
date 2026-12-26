import { assert, describe, it } from '@effect/vitest'

import { SharePolicy } from '#ui-learning/api/share-policy'

describe('SharePolicy.isAddressTaken', () => {
  it.each([
    { address: 'team-notes', expected: true, name: 'an address that a chat has' },
    { address: 'team', expected: false, name: 'the start of one' },
  ])('answers $expected for $name', ({ address, expected }) => {
    const shares = [{ address: 'layer-notes' }, { address: 'team-notes' }]

    assert.strictEqual(SharePolicy.isAddressTaken(shares, address), expected)
  })
})
