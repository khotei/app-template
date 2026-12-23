import { assert, describe, it } from '@effect/vitest'
import { Result, Struct } from 'effect'

import { assertSchemaEquals } from '@app-template/packages/testing'

import { MessageAsk } from '#chat/domain/message/message-ask'
import { AskedMessage } from '#chat/domain/message/message.model'
import { RunActiveError } from '#chat/domain/run/run.model'
import {
  chat,
  firstMessage,
  firstMessageStored,
  queuedRun,
  withNewest,
} from '#testing/chat/chat.test-fixture'

describe('MessageAsk', () => {
  describe('decide', () => {
    it("makes the user's new message in a chat with no Run", () => {
      assert.deepStrictEqual(
        MessageAsk.decide(chat, firstMessage.text),
        Result.succeed({
          author: 'user',
          chatId: chat.id,
          text: firstMessage.text,
          userId: chat.userId,
        }),
      )
    })

    it('refuses a chat whose newest Run is active with RunActiveError, naming it', () => {
      const refused = MessageAsk.decide(withNewest(queuedRun), firstMessage.text)

      assertSchemaEquals(
        RunActiveError,
        Result.merge(refused),
        new RunActiveError({ id: queuedRun.id }),
      )
    })
  })

  describe('queue', () => {
    it("gives the user's message with its queued Run", () => {
      const asked = MessageAsk.queue(firstMessageStored, queuedRun)

      assert.instanceOf(asked, AskedMessage)
      assert.deepStrictEqual(Struct.omit(asked, ['run']), firstMessageStored)
      assert.deepStrictEqual(asked.run, queuedRun)
    })
  })
})
