import { assert, describe, it } from '@effect/vitest'
import { DateTime, Effect } from 'effect'

import { assertSchemaEquals, epoch, isUuidV7 } from '@app-template/packages/testing'

import type { Chat } from '#chat/domain/chat/chat.model'
import { RunRetry } from '#chat/domain/run/run-retry'
import { QueuedRun, RunNotRetryableError } from '#chat/domain/run/run.model'
import {
  chat,
  completedRun,
  failedRun,
  overdueAt,
  queuedRun,
  withNewest,
} from '#testing/chat/chat.test-fixture'

describe('RunRetry.buildQueuedRun', () => {
  it.effect("answers a new queued Run of the failed newest Run's user message", () =>
    Effect.gen(function* () {
      const queued = yield* RunRetry.buildQueuedRun(withNewest(failedRun), epoch)

      assert.isTrue(isUuidV7(queued.id) && queued.id !== failedRun.id)
      assert.deepStrictEqual(
        queued,
        new QueuedRun({ ...queuedRun, createdAt: DateTime.makeUnsafe(1), id: queued.id }),
      )
    }),
  )

  it.effect("answers a new queued Run of the overdue newest Run's user message", () =>
    Effect.gen(function* () {
      const queued = yield* RunRetry.buildQueuedRun(withNewest(queuedRun), overdueAt)

      assert.isTrue(isUuidV7(queued.id) && queued.id !== queuedRun.id)
      assert.strictEqual(queued.userMessageId, queuedRun.userMessageId)
      assert.deepStrictEqual(queued.createdAt, overdueAt)
    }),
  )

  it.effect.each<{ readonly name: string; readonly chat: Chat }>([
    { chat, name: 'a chat stored with no message' },
    { chat: withNewest(completedRun), name: 'a chat whose newest Run has not failed' },
    { chat: withNewest(queuedRun), name: 'a chat whose newest Run is active and not overdue' },
  ])('answers no Run for $name, refused with RunNotRetryableError', ({ chat }) =>
    Effect.gen(function* () {
      const error = yield* RunRetry.buildQueuedRun(chat, epoch).pipe(Effect.flip)

      assertSchemaEquals(RunNotRetryableError, error, new RunNotRetryableError())
    }),
  )
})
