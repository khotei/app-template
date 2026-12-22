import { assert, describe, it } from '@effect/vitest'

import { ChatContextPolicy } from '#chat/domain/chat-context/chat-context-policy'
import { runUsage } from '#testing/chat/chat.test-fixture'

describe('ChatContextPolicy.buildUsageTokensSize', () => {
  it("counts a usage's prompt tokens and its output's", () => {
    assert.strictEqual(ChatContextPolicy.buildUsageTokensSize(runUsage), 135)
  })
})

describe('ChatContextPolicy.isOverLimit', () => {
  it.each([
    { over: false, tokens: 0, usage: { outputTokens: 0, promptTokens: 0 } },
    { over: false, tokens: 800, usage: { outputTokens: 300, promptTokens: 500 } },
    { over: true, tokens: 801, usage: { outputTokens: 301, promptTokens: 500 } },
  ])(
    'is $over of a reply whose prompt and output hold $tokens tokens under a limit of 1000, cut past 0.8 of it',
    ({ usage, over }) => {
      assert.strictEqual(ChatContextPolicy.isOverLimit(usage, { tokensLimit: 1000 }), over)
    },
  )
})
