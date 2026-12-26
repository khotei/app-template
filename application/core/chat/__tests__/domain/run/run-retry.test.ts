import { assert, describe, it } from '@effect/vitest'
import { Result } from 'effect'

import { assertSchemaEquals } from '@app-template/packages/testing'

import type { Chat } from '#chat/domain/chat/chat.model'
import { RunRetry } from '#chat/domain/run/run-retry'
import { RunNotRetryableError } from '#chat/domain/run/run.model'
import {
  chat,
  completedRun,
  failedRun,
  retriedRun,
  retriedRunGenerated,
  withNewest,
} from '#testing/chat/chat.test-fixture'

describe('RunRetry.createQueuedRun', () => {
  it("answers a new queued Run of the failed newest Run's user message", () => {
    assert.deepStrictEqual(
      RunRetry.createQueuedRun(withNewest(failedRun), retriedRunGenerated),
      Result.succeed(retriedRun),
    )
  })

  it.each<{ readonly name: string; readonly chat: Chat }>([
    { chat, name: 'a chat no ask has reached' },
    { chat: withNewest(completedRun), name: 'a chat whose newest Run has not failed' },
  ])('answers no Run for $name, refused with RunNotRetryableError', ({ chat }) => {
    const refused = RunRetry.createQueuedRun(chat, retriedRunGenerated)

    assertSchemaEquals(RunNotRetryableError, Result.merge(refused), new RunNotRetryableError())
  })
})
