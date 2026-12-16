import { assert, describe, it } from '@effect/vitest'

import { MessageText } from '#chat/domain/message/message.util'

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
    {
      name: 'a text whose 2 000th character is an emoji with the emoji whole',
      text: `${'a'.repeat(1_999)}😀${'b'.repeat(10)}`,
      opening: `${'a'.repeat(1_999)}😀`,
    },
    {
      name: 'a text opening with 2 000 line breaks past them',
      text: `${'\n'.repeat(2_000)}Plan a trip`,
      opening: 'Plan a trip',
    },
  ])('cuts $name', ({ text, opening }) => {
    assert.strictEqual(MessageText.buildOpening(text), opening)
  })
})
