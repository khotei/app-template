import { assert, describe, it } from '@effect/vitest'
import { Struct } from 'effect'

import { ChatFactory } from '#chat/domain/chat/chat-factory'
import { chat, owner } from '#testing/chat/chat.test-fixture'

/** The id and times `chat` was made with. */
const minted = Struct.pick(chat, ['createdAt', 'id', 'updatedAt'])

describe('ChatFactory', () => {
  describe('createChat', () => {
    it('makes an untitled chat of the user, with no context cut and no Run', () => {
      assert.deepStrictEqual(ChatFactory.createChat({ userId: owner }, minted), chat)
    })
  })
})
