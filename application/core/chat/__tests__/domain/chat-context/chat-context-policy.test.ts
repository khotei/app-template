import { assert, describe, it } from '@effect/vitest'

import { ChatContextPolicy } from '#chat/domain/chat-context/chat-context-policy'

describe('ChatContextPolicy.isOverLimit', () => {
  it.each([
    { over: false, tokensSize: 0 },
    { over: false, tokensSize: 800 },
    { over: true, tokensSize: 801 },
  ])(
    'is $over of $tokensSize tokens under a limit of 1000, cut past 0.8 of it',
    ({ tokensSize, over }) => {
      assert.strictEqual(ChatContextPolicy.isOverLimit(tokensSize, { tokensLimit: 1000 }), over)
    },
  )
})
