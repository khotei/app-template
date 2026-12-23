import { assert, describe, it } from '@effect/vitest'
import { Result } from 'effect'

import { assertSchemaEquals } from '@app-template/packages/testing'

import { RunRetry } from '#chat/domain/run/run-retry'
import { RunNotRetryableError } from '#chat/domain/run/run.model'
import { completedRun, failedRun, withNewest } from '#testing/chat/chat.test-fixture'

describe('RunRetry', () => {
  describe('decide', () => {
    it("queues a new Run of the failed newest Run's user message", () => {
      assert.deepStrictEqual(
        RunRetry.decide(withNewest(failedRun)),
        Result.succeed({
          chatId: failedRun.chatId,
          status: 'queued',
          userId: failedRun.userId,
          userMessageId: failedRun.userMessageId,
        }),
      )
    })

    it('refuses a chat whose newest Run is not failed with RunNotRetryableError', () => {
      const refused = RunRetry.decide(withNewest(completedRun))

      assertSchemaEquals(RunNotRetryableError, Result.merge(refused), new RunNotRetryableError())
    })
  })
})
