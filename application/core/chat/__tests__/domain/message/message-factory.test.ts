import { assert, describe, it } from '@effect/vitest'
import { DateTime } from 'effect'

import { MessageFactory } from '#chat/domain/message/message-factory'
import { UserMessage } from '#chat/domain/message/message.model'
import { completedRun, firstMessage, queuedRun, sureMessage } from '#testing/chat/chat.test-fixture'

describe('MessageFactory.createUserMessage', () => {
  it("makes the message the Run answers, in that Run's chat, for its owner, with that Run", () => {
    // Past the Run's own time, so a message that took that one differs.
    const createdAt = DateTime.makeUnsafe(1000)

    assert.deepStrictEqual(
      MessageFactory.createUserMessage(queuedRun, { createdAt, text: firstMessage.text }),
      new UserMessage({ ...firstMessage, createdAt }),
    )
  })
})

describe('MessageFactory.createAssistantMessage', () => {
  it("makes the message the completed Run names, in that Run's chat, for its owner", () => {
    assert.deepStrictEqual(
      MessageFactory.createAssistantMessage(completedRun, {
        createdAt: sureMessage.createdAt,
        text: 'Sure.',
      }),
      sureMessage,
    )
  })
})
