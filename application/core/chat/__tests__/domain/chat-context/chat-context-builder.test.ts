import { assert, describe, it } from '@effect/vitest'
import { Option } from 'effect'

import { ChatContextBuilder } from '#chat/domain/chat-context/chat-context-builder'
import { userMessageAt } from '#testing/chat/chat.test-fixture'

describe('ChatContextBuilder.build', () => {
  const ofWhat = userMessageAt(3, 'Of what?')

  it('sends the messages of an uncut chat as they are', () => {
    assert.deepStrictEqual(ChatContextBuilder.build(Option.none(), [ofWhat]), [ofWhat])
  })

  it("opens a cut chat's messages with the summary its context holds", () => {
    const context = { compacted: 'They spoke of a photo.', headMessageId: ofWhat.id }

    assert.deepStrictEqual(ChatContextBuilder.build(Option.some(context), [ofWhat]), [
      {
        author: 'user',
        text: 'Earlier messages of this conversation are not shown to you. A summary of them:\n\nThey spoke of a photo.',
      },
      ofWhat,
    ])
  })
})
