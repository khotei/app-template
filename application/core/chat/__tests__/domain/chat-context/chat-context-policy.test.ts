import { assert, describe, it } from '@effect/vitest'

import { ChatContextPolicy } from '#chat/domain/chat-context/chat-context-policy'
import { runUsage } from '#testing/chat/chat.test-fixture'

describe('ChatContextPolicy.buildSize', () => {
  it("counts a usage's prompt tokens and its output's", () => {
    assert.strictEqual(ChatContextPolicy.buildSize(runUsage), 135)
  })
})

describe('ChatContextPolicy.isCompactionDue', () => {
  it.each([
    { over: false, tokens: 0 },
    { over: false, tokens: 800 },
    { over: true, tokens: 801 },
  ])(
    'is $over of a reply whose prompt held $tokens tokens under a limit of 1000, compacted past 0.8 of it',
    ({ tokens, over }) => {
      const usage = { outputTokens: 0, promptTokens: tokens }

      assert.strictEqual(ChatContextPolicy.isCompactionDue(usage, { tokensLimit: 1000 }), over)
    },
  )
})
