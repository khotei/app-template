import { assert, describe, it } from '@effect/vitest'

import { ChatNewsPolicy } from '#chat/logic/chat-news.logic'
import { ChatScreen } from '#chat/logic/chat-screen.logic'
import { firstMessageAt, secondMessage, sureMessage } from '#testing/chat/chat.test-fixture'

const awaited = { messages: [firstMessageAt('started')] }
const failed = { messages: [firstMessageAt('failed')] }
const replied = { messages: [firstMessageAt('completed'), sureMessage] }
const askedAgain = { messages: [...replied.messages, secondMessage] }

describe('ChatNewsPolicy', () => {
  describe('build', () => {
    it.fails.each([
      {
        name: 'a question the api took',
        news: 'none',
        next: 'replying',
        screen: ChatScreen.Replying(awaited),
      },
      {
        name: 'a question after an earlier reply was told',
        news: 'replied',
        next: 'replying',
        screen: ChatScreen.Replying(askedAgain),
      },
      {
        name: 'a reply that came',
        news: 'replying',
        next: 'replied',
        screen: ChatScreen.Ready(replied),
      },
      {
        name: 'a reply that failed',
        news: 'replying',
        next: 'replyFailed',
        screen: ChatScreen.Ready(failed),
      },
      {
        name: 'a reply there as the chat opened',
        news: 'none',
        next: 'none',
        screen: ChatScreen.Ready(replied),
      },
      {
        name: 'a read that failed while a reply is awaited',
        news: 'replying',
        next: 'replying',
        screen: ChatScreen.Unavailable(awaited),
      },
    ] as const)('tells $next for $name', ({ news, next, screen }) => {
      assert.strictEqual(ChatNewsPolicy.build(news, screen), next)
    })
  })
})
