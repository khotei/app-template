import { assert, describe, it } from '@effect/vitest'
import { Result } from 'effect'

import { assertSchemaEquals } from '@app-template/packages/testing'

import { MessageAsk } from '#chat/domain/message/message-ask'
import { RunActiveError } from '#chat/domain/run/run.model'
import { chat, firstMessage, queuedRun, withNewest } from '#testing/chat/chat.test-fixture'

describe('MessageAsk', () => {
  describe('decide', () => {
    it.fails("queues the first Run of the user's message in a chat with no Run", () => {
      assert.deepStrictEqual(
        MessageAsk.decide(chat, firstMessage),
        Result.succeed({
          chatId: firstMessage.chatId,
          userId: firstMessage.userId,
          userMessageId: firstMessage.id,
        }),
      )
    })

    it.fails('refuses a chat whose newest Run is active with RunActiveError, naming it', () => {
      const refused = MessageAsk.decide(withNewest(queuedRun), firstMessage)

      assertSchemaEquals(
        RunActiveError,
        Result.merge(refused),
        new RunActiveError({ id: queuedRun.id }),
      )
    })
  })
})
