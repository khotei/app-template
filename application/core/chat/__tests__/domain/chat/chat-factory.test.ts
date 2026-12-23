import { assert, describe, it } from '@effect/vitest'
import { Option } from 'effect'

import { ChatFactory } from '#chat/domain/chat/chat-factory'
import { ChatTitle } from '#chat/domain/chat/chat.model'
import { messageId } from '#testing/chat/chat.test-fixture'

describe('ChatFactory', () => {
  describe('title', () => {
    it('sets the title given, and no other field', () => {
      assert.deepStrictEqual(ChatFactory.title(ChatTitle.make('Lisbon weekend')), {
        title: Option.some(ChatTitle.make('Lisbon weekend')),
      })
    })
  })

  describe('cut', () => {
    it('sets the context given, and no other field', () => {
      assert.deepStrictEqual(
        ChatFactory.cut({ compacted: 'They spoke of a photo.', headMessageId: messageId }),
        { context: Option.some({ compacted: 'They spoke of a photo.', headMessageId: messageId }) },
      )
    })
  })
})
