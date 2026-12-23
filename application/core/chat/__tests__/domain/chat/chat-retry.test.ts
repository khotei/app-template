import { assert, describe, it } from '@effect/vitest'
import { Result } from 'effect'

import { assertSchemaEquals } from '@app-template/packages/testing'

import { ChatRetry } from '#chat/domain/chat/chat-retry'
import type { Chat } from '#chat/domain/chat/chat.model'
import { RunNotRetryableError } from '#chat/domain/run/run.model'
import {
  chat,
  completedRun,
  failedRun,
  queuedRun,
  startedRun,
  withNewest,
} from '#testing/chat/chat.test-fixture'

describe('ChatRetry', () => {
  describe('ensureAllowed', () => {
    it("returns the chat's failed newest Run", () => {
      const allowed = ChatRetry.ensureAllowed(withNewest(failedRun))

      assert.strictEqual(Result.getOrThrow(allowed), failedRun)
    })

    it.each<{ readonly name: string; readonly chat: Chat }>([
      { chat, name: 'a chat with no Run' },
      { chat: withNewest(queuedRun), name: 'a chat whose newest Run is queued' },
      { chat: withNewest(startedRun), name: 'a chat whose newest Run is started' },
      { chat: withNewest(completedRun), name: 'a chat whose newest Run is completed' },
    ])('refuses $name with RunNotRetryableError', ({ chat }) => {
      const refused = ChatRetry.ensureAllowed(chat)

      assertSchemaEquals(RunNotRetryableError, Result.merge(refused), new RunNotRetryableError())
    })
  })

  describe('buildRunFields', () => {
    it("queues a new Run of the failed Run's user message", () => {
      assert.deepStrictEqual(ChatRetry.buildRunFields(failedRun), {
        chatId: failedRun.chatId,
        status: 'queued',
        userId: failedRun.userId,
        userMessageId: failedRun.userMessageId,
      })
    })
  })
})
