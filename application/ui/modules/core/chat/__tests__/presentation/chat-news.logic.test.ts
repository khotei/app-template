import { assert, describe, it } from '@effect/vitest'
import { Option } from 'effect'

import { ChatNewsPolicy } from '#chat/presentation/chat-news.logic'
import { ChatPresentation } from '#chat/presentation/chat-presentation.logic'
import { awaitedMessages, firstMessageAt, repliedMessages, secondMessage } from '#chat/testing'

const nextCursor = Option.none()
const awaited = { messages: awaitedMessages, nextCursor }
const cancelled = { messages: [firstMessageAt('cancelled')], nextCursor }
const failed = { messages: [firstMessageAt('failed')], nextCursor }
const replied = { messages: repliedMessages, nextCursor }
const askedAgain = { messages: [...repliedMessages, secondMessage], nextCursor }

describe('ChatNewsPolicy.build', () => {
  it.each([
    {
      name: 'a question the api took',
      news: 'none',
      next: 'replying',
      presentation: ChatPresentation.Replying(awaited),
    },
    {
      name: 'a question after an earlier reply was told',
      news: 'replied',
      next: 'replying',
      presentation: ChatPresentation.Replying(askedAgain),
    },
    {
      name: 'a reply that came',
      news: 'replying',
      next: 'replied',
      presentation: ChatPresentation.Ready(replied),
    },
    {
      name: 'a reply that failed',
      news: 'replying',
      next: 'replyFailed',
      presentation: ChatPresentation.Ready(failed),
    },
    {
      name: 'a reply that was cancelled',
      news: 'replying',
      next: 'none',
      presentation: ChatPresentation.Ready(cancelled),
    },
    {
      name: 'a reply there as the chat opened',
      news: 'none',
      next: 'none',
      presentation: ChatPresentation.Ready(replied),
    },
    {
      name: 'a read that failed while a reply is awaited',
      news: 'replying',
      next: 'replying',
      presentation: ChatPresentation.Unavailable(awaited),
    },
  ] as const)('tells $next for $name', ({ news, next, presentation }) => {
    assert.strictEqual(ChatNewsPolicy.build(news, presentation), next)
  })
})
