import { assert, describe, it } from '@effect/vitest'

import { MessageFactory } from '#chat/domain/message/message-factory'
import { chatId, owner, startedRun } from '#testing/chat/chat.test-fixture'

describe('MessageFactory', () => {
  describe('reply', () => {
    it("makes the assistant's message in the chat of the started Run, for its owner", () => {
      assert.deepStrictEqual(MessageFactory.reply(startedRun, 'Sure.'), {
        author: 'assistant',
        chatId,
        text: 'Sure.',
        userId: owner,
      })
    })
  })
})
