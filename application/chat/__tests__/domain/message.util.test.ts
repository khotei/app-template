import { assert, describe, it } from '@effect/vitest'

import { MessageText } from '#chat/domain/message.util'

describe('MessageText.buildOpening', () => {
  it.each([
    {
      name: 'a text of 3 000 characters to its first 2 000',
      text: `${'a'.repeat(2_000)}${'b'.repeat(1_000)}`,
      opening: 'a'.repeat(2_000),
    },
    {
      name: 'a text of 2 000 characters whole',
      text: 'a'.repeat(2_000),
      opening: 'a'.repeat(2_000),
    },
  ])('cuts $name', ({ text, opening }) => {
    assert.strictEqual(MessageText.buildOpening(text), opening)
  })
})
