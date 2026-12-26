import { assert, describe, it } from '@effect/vitest'
import { Option, Schema } from 'effect'

import { ChatView } from '#ui-learning/api/chat.model'

describe('ChatView', () => {
  it.each([
    { ask: '  ', expected: false },
    { ask: ' x ', expected: true },
  ])('answers $expected for a chat with the ask "$ask"', ({ ask, expected }) => {
    const chat = { runs: [{ ask, reply: Option.none() }], title: 'Models' }

    assert.strictEqual(Schema.is(ChatView)(chat), expected)
  })
})
