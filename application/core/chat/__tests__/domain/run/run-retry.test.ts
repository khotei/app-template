import { assert, describe, it } from '@effect/vitest'
import { Effect } from 'effect'

import { assertSchemaEquals, isUuidV7 } from '@app-template/packages/testing'

import type { Chat } from '#chat/domain/chat/chat.model'
import { RunRetry } from '#chat/domain/run/run-retry'
import { QueuedRun, RunNotRetryableError } from '#chat/domain/run/run.model'
import {
  chat,
  completedRun,
  failedRun,
  queuedRun,
  withNewest,
} from '#testing/chat/chat.test-fixture'

describe('RunRetry.buildQueuedRun', () => {
  it.effect("answers a new queued Run of the failed newest Run's user message", () =>
    Effect.gen(function* () {
      const queued = yield* RunRetry.buildQueuedRun(withNewest(failedRun))

      assert.isTrue(isUuidV7(queued.id) && queued.id !== failedRun.id)
      assert.deepStrictEqual(queued, new QueuedRun({ ...queuedRun, id: queued.id }))
    }),
  )

  it.effect.each<{ readonly name: string; readonly chat: Chat }>([
    { chat, name: 'a chat stored with no message' },
    { chat: withNewest(completedRun), name: 'a chat whose newest Run has not failed' },
  ])('answers no Run for $name, refused with RunNotRetryableError', ({ chat }) =>
    Effect.gen(function* () {
      const error = yield* RunRetry.buildQueuedRun(chat).pipe(Effect.flip)

      assertSchemaEquals(RunNotRetryableError, error, new RunNotRetryableError())
    }),
  )
})
