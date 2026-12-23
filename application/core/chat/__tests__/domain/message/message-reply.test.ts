import { assert, describe, it } from '@effect/vitest'
import { Struct } from 'effect'

import { MessageReply } from '#chat/domain/message/message-reply'
import { AssistantMessage } from '#chat/domain/message/message.model'
import { CompletedRun } from '#chat/domain/run/run.model'
import {
  assistantMessageAt,
  chatId,
  owner,
  runUsage,
  startedRun,
} from '#testing/chat/chat.test-fixture'

/** The assistant's message as its insert made it, before its Run is known. */
const reply = Struct.omit(assistantMessageAt(2, 'Sure.'), ['run'])

describe('MessageReply', () => {
  describe('buildMessageFields', () => {
    it("makes the assistant's message in the chat of the started Run, for its owner", () => {
      assert.deepStrictEqual(MessageReply.buildMessageFields(startedRun, 'Sure.'), {
        author: 'assistant',
        chatId,
        text: 'Sure.',
        userId: owner,
      })
    })
  })

  describe('complete', () => {
    it("gives the assistant's message with its Run completed by it, at the usage", () => {
      assert.deepStrictEqual(
        MessageReply.complete(startedRun, { message: reply, usage: runUsage }),
        new AssistantMessage({
          ...reply,
          run: new CompletedRun({
            ...startedRun,
            assistantMessageId: reply.id,
            status: 'completed',
            usage: runUsage,
          }),
        }),
      )
    })
  })
})
