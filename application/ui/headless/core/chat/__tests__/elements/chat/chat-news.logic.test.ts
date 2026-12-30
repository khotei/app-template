import { assert, describe, it } from '@effect/vitest'

import { awaitedMessages, firstMessageAt, repliedMessages, secondMessage } from '#chat/testing'
import { ChatNewsPolicy } from '#headless/chat/elements/chat/chat-news.logic'
import { ChatScreen } from '#headless/chat/elements/chat/chat-screen.logic'

const awaited = { messages: awaitedMessages }
const cancelled = { messages: [firstMessageAt('cancelled')] }
const failed = { messages: [firstMessageAt('failed')] }
const replied = { messages: repliedMessages }
const askedAgain = { messages: [...repliedMessages, secondMessage] }

describe('ChatNewsPolicy.build', () => {
  it.each([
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
      name: 'a reply that was cancelled',
      news: 'replying',
      next: 'none',
      screen: ChatScreen.Ready(cancelled),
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
