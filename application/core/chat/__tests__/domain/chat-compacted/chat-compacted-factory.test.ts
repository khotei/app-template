import { assert, describe, it } from '@effect/vitest'

import { ChatCompactedFactory } from '#chat/domain/chat-compacted/chat-compacted-factory'
import { userMessageAt } from '#testing/chat/chat.test-fixture'

describe('ChatCompactedFactory.buildChatCompacted', () => {
  it('keeps the summary given, and the first message that remains as the head', () => {
    const ofWhat = userMessageAt(3, 'Of what?')
    const andNow = userMessageAt(5, 'And now?')

    assert.deepStrictEqual(
      ChatCompactedFactory.buildChatCompacted([ofWhat, andNow], 'They spoke of a photo.'),
      {
        headMessageId: ofWhat.id,
        summary: 'They spoke of a photo.',
      },
    )
  })
})
