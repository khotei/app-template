import { assert, describe, it } from '@effect/vitest'
import { Effect } from 'effect'
import { Story } from 'effect/ui/testing'

import { ChatLogic } from '#chat/logic/chat.logic'
import { awaitedMessages, chatId, repliedMessages } from '#testing/chat/chat.test-fixture'

describe('ChatLogic', () => {
  it.effect('tells of a reply that came while the chat was open', () =>
    Effect.gen(function* () {
      const story = yield* Story.make(ChatLogic, { chatId })

      story.loaded('messages', awaitedMessages).loaded('messages', repliedMessages)

      assert.strictEqual(story.model.news, 'replied')
    }),
  )
})
