import { assert, describe, it } from '@effect/vitest'

import { MessageFactory } from '#chat/domain/message/message-factory'
import { chat, chatId, owner, startedRun } from '#testing/chat/chat.test-fixture'

describe('MessageFactory', () => {
  describe('ask', () => {
    it("makes the user's message of the chat's owner in that chat", () => {
      assert.deepStrictEqual(MessageFactory.ask(chat, 'Plan a weekend in Lisbon'), {
        author: 'user',
        chatId,
        text: 'Plan a weekend in Lisbon',
        userId: owner,
      })
    })
  })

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
