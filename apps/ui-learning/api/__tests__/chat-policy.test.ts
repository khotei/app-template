import { assert, describe, it } from '@effect/vitest'

import { ChatPolicy } from '#ui-learning/api/chat-policy'

describe('ChatPolicy.isActive', () => {
  it.each([
    { expected: true, name: 'a Run a moment before its end', now: 999 },
    { expected: false, name: 'a Run at its end', now: 1000 },
  ])('answers $expected for $name', ({ expected, now }) => {
    assert.strictEqual(ChatPolicy.isActive({ endsAt: 1000 }, now), expected)
  })
})
