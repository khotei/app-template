import { assert, describe, it } from '@effect/vitest'
import { Schema } from 'effect'

import { ShareAddress, ShareTitle } from '#ui-learning/api/share.model'

describe('ShareAddress', () => {
  it.each([
    { address: 'ab', expected: false },
    { address: 'abc', expected: true },
    { address: 'a'.repeat(30), expected: true },
    { address: 'a'.repeat(31), expected: false },
    { address: 'my-chat-2', expected: true },
    { address: 'My chat', expected: false },
  ])('answers $expected for the address "$address"', ({ address, expected }) => {
    assert.strictEqual(Schema.is(ShareAddress)(address), expected)
  })
})

describe('ShareTitle', () => {
  it.each([
    { expected: false, title: '' },
    { expected: false, title: '  ' },
    { expected: true, title: ' x ' },
  ])('answers $expected for the title "$title"', ({ expected, title }) => {
    assert.strictEqual(Schema.is(ShareTitle)(title), expected)
  })
})
