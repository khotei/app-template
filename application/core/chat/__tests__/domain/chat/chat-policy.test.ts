import { assert, describe, it } from '@effect/vitest'

import { ChatPolicy } from '#chat/domain/chat/chat-policy'
import { chat, queuedRun, withNewest } from '#testing/chat/chat.test-fixture'

describe('ChatPolicy', () => {
  describe('isNew', () => {
    it('reads a chat no ask has reached as new', () => {
      assert.isTrue(ChatPolicy.isNew(chat))
    })

    it('reads a chat with a Run as not new', () => {
      assert.isFalse(ChatPolicy.isNew(withNewest(queuedRun)))
    })
  })
})
