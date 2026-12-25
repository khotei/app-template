import { assert, describe, it } from '@effect/vitest'

import { ChatContextFactory } from '#chat/domain/chat-context/chat-context-factory'
import { userMessageAt } from '#testing/chat/chat.test-fixture'

describe('ChatContextFactory', () => {
  describe('createChatContext', () => {
    it('opens the context at the first message that remains, after the summary given', () => {
      const ofWhat = userMessageAt(3, 'Of what?')
      const andNow = userMessageAt(5, 'And now?')

      assert.deepStrictEqual(
        ChatContextFactory.createChatContext([ofWhat, andNow], 'They spoke of a photo.'),
        {
          compacted: 'They spoke of a photo.',
          headMessageId: ofWhat.id,
        },
      )
    })
  })
})
