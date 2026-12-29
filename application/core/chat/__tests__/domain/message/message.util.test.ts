import { assert, describe, it } from '@effect/vitest'

import { MessageString } from '#chat/domain/message/message.util'

describe('MessageString.buildOpening', () => {
  it.each([
    {
      name: 'a text of 3 000 characters to its first 2 000',
      opening: 'a'.repeat(2_000),
      text: `${'a'.repeat(2_000)}${'b'.repeat(1_000)}`,
    },
    {
      name: 'a text of 2 000 characters whole',
      opening: 'a'.repeat(2_000),
      text: 'a'.repeat(2_000),
    },
    {
      name: 'a text whose 2 000th character is an emoji with the emoji whole',
      opening: `${'a'.repeat(1_999)}😀`,
      text: `${'a'.repeat(1_999)}😀${'b'.repeat(10)}`,
    },
    {
      name: 'a text opening with 2 000 line breaks past them',
      opening: 'Plan a trip',
      text: `${'\n'.repeat(2_000)}Plan a trip`,
    },
  ])('cuts $name', ({ text, opening }) => {
    assert.strictEqual(MessageString.buildOpening(text), opening)
  })
})
