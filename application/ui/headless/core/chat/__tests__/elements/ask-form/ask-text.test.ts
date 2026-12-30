import { assert, describe, it } from '@effect/vitest'

import { AskText } from '#headless/chat/elements/ask-form/ask-text'

describe('AskText.buildLength', () => {
  it('says how long a text is of how long it may be, both as the api counts them', () => {
    // Two UTF-16 units each: a count of units would say 40,002.
    const length = AskText.buildLength('😀'.repeat(20_001))

    assert.strictEqual(length, '20,001 / 20,000')
  })
})
