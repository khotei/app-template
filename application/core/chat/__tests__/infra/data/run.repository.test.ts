import { assert, describe, it } from '@effect/vitest'
import { DateTime, Effect } from 'effect'

import { epoch } from '@app-template/packages/testing'

import type { RunMove } from '#chat/domain/run/run-factory'
import { CompletedRun, FailedRun, StartedRun } from '#chat/domain/run/run.model'
import { RunStatement } from '#chat/infra/data/run.repository'
import { completedRun, failedRun, queuedRun, startedRun } from '#testing/chat/chat.test-fixture'

/** When each Run a case moves was read: before `epoch`, so the write shows its `updatedAt` moved. */
const readAt = DateTime.makeUnsafe('2026-11-09T00:00:00.000Z')

/** The time each move writes: the `TestClock`'s, `epoch`. */
const movedAt = DateTime.toDateUtc(epoch)

/**
 * One row per arrow: the Run as read, the variant it moves to, the columns its write sets, and
 * that variant as written.
 */
const moves: ReadonlyArray<{
  readonly name: string
  readonly move: RunMove
  readonly moved: RunMove['to']
  readonly set: object
}> = [
  {
    move: { from: queuedRun, to: new StartedRun({ ...startedRun, updatedAt: readAt }) },
    moved: new StartedRun({ ...startedRun, updatedAt: epoch }),
    name: 'queued → started',
    set: { status: 'started', updatedAt: movedAt },
  },
  {
    move: { from: queuedRun, to: new FailedRun({ ...failedRun, updatedAt: readAt }) },
    moved: new FailedRun({ ...failedRun, updatedAt: epoch }),
    name: 'queued → failed',
    set: { failure: failedRun.failure, status: 'failed', updatedAt: movedAt },
  },
  {
    move: { from: startedRun, to: new CompletedRun({ ...completedRun, updatedAt: readAt }) },
    moved: new CompletedRun({ ...completedRun, updatedAt: epoch }),
    name: 'started → completed',
    set: {
      assistantMessageId: completedRun.assistantMessageId,
      status: 'completed',
      updatedAt: movedAt,
      usage: completedRun.usage,
    },
  },
  {
    move: { from: startedRun, to: new FailedRun({ ...failedRun, updatedAt: readAt }) },
    moved: new FailedRun({ ...failedRun, updatedAt: epoch }),
    name: 'started → failed',
    set: { failure: failedRun.failure, status: 'failed', updatedAt: movedAt },
  },
]

describe('RunStatement.move', () => {
  it.effect.each(moves)(
    "$name sets the target's own columns with updatedAt moved to now, never the id, under the id and the status it was read in, and answers the target as written",
    ({ move, moved, set }) =>
      Effect.gen(function* () {
        const statement = yield* RunStatement.move(move)

        assert.deepStrictEqual(statement, {
          moved,
          set,
          where: { id: move.from.id, status: move.from.status },
        })
      }),
  )
})
