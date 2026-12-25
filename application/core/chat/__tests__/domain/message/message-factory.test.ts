import { assert, describe, it } from '@effect/vitest'

import { MessageFactory } from '#chat/domain/message/message-factory'
import {
  askedMessage,
  chat,
  completedRun,
  sureMessage,
  userMessageParts,
} from '#testing/chat/chat.test-fixture'

describe('MessageFactory.createUserMessage', () => {
  it("makes the user's message of the chat's owner in that chat, with the Run it queues", () => {
    assert.deepStrictEqual(MessageFactory.createUserMessage(chat, userMessageParts), askedMessage)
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
