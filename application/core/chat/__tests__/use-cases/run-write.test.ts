import { assert, describe, it } from '@effect/vitest'
import { Array as Arr, DateTime, Effect, Layer } from 'effect'

import { QueueError } from '@app-template/packages/aws/queue'
import { epoch } from '@app-template/packages/testing'

import type { RunMove } from '#chat/domain/run/run-factory'
import { CompletedRun, FailedRun, StartedRun } from '#chat/domain/run/run.model'
import { type RunEntitySet, RunRepository } from '#chat/infra/data/run.repository'
import { RunWrite } from '#chat/use-cases/run-write'
import { recordRunWrites } from '#testing/chat/chat-repository.test-fake'
import { completedRun, failedRun, queuedRun, startedRun } from '#testing/chat/chat.test-fixture'

/** When each Run a case moves was read: before `epoch`, so the write shows its `updatedAt` moved. */
const readAt = DateTime.makeUnsafe('2026-11-09T00:00:00.000Z')

/** The time each move writes: the `TestClock`'s, `epoch`. */
const movedAt = DateTime.toDateUtc(epoch)

/**
 * One row per arrow: the Run as read, the variant it moves to, the columns its write sets, and the
 * Run it returns, at `epoch`.
 */
const moves: ReadonlyArray<{
  readonly name: string
  readonly move: RunMove
  readonly moved: RunMove['to']
  readonly set: RunEntitySet
}> = [
  {
    move: { from: queuedRun, to: new StartedRun({ ...startedRun, updatedAt: readAt }) },
    moved: startedRun,
    name: 'queued → started',
    set: { id: queuedRun.id, status: 'started', updatedAt: movedAt },
  },
  {
    move: { from: queuedRun, to: new FailedRun({ ...failedRun, updatedAt: readAt }) },
    moved: failedRun,
    name: 'queued → failed',
    set: { failure: failedRun.failure, id: queuedRun.id, status: 'failed', updatedAt: movedAt },
  },
  {
    move: { from: startedRun, to: new CompletedRun({ ...completedRun, updatedAt: readAt }) },
    moved: completedRun,
    name: 'started → completed',
    set: {
      assistantMessageId: completedRun.assistantMessageId,
      id: queuedRun.id,
      status: 'completed',
      updatedAt: movedAt,
      usage: completedRun.usage,
    },
  },
  {
    move: { from: startedRun, to: new FailedRun({ ...failedRun, updatedAt: readAt }) },
    moved: failedRun,
    name: 'started → failed',
    set: { failure: failedRun.failure, id: queuedRun.id, status: 'failed', updatedAt: movedAt },
  },
]

const move = Effect.fnUntraced(function* (runMove: RunMove) {
  const runs = yield* RunRepository
  return yield* RunWrite.move(runs, runMove)
})

const failOnRefusal = Effect.fnUntraced(function* (sent: Effect.Effect<void, QueueError>) {
  const runs = yield* RunRepository
  return yield* RunWrite.failOnRefusal(runs, queuedRun)(sent)
})

describe('RunWrite.move', () => {
  it.effect.each(moves)(
    "$name writes the target's own columns with updatedAt moved to now, under the status it was read in, and returns it",
    ({ move: runMove, moved: expected, set }) => {
      const runs = recordRunWrites()
      return Effect.gen(function* () {
        const moved = yield* move(runMove)

        assert.deepStrictEqual(moved, expected)
        assert.deepStrictEqual(yield* runs.updates, [
          { set, where: { id: runMove.from.id, status: runMove.from.status } },
        ])
      }).pipe(Effect.provide(Layer.mock(RunRepository, runs.mock)))
    },
    { fails: true },
  )
})

describe('RunWrite.failOnRefusal', () => {
  it.effect.fails(
    'writes the Run failed with the text of its cause, under the status it was read in',
    () => {
      const runs = recordRunWrites()
      return Effect.gen(function* () {
        const failed = yield* failOnRefusal(
          Effect.fail(new QueueError({ cause: new Error('SQS is unavailable') })),
        )

        const updates = yield* runs.updates
        assert.strictEqual(failed.status, 'failed')
        assert.deepStrictEqual(
          Arr.map(updates, ({ set, where }) => ({ status: set.status, where })),
          [{ status: 'failed', where: { id: queuedRun.id, status: 'queued' } }],
        )
        assert.include(Arr.getUnsafe(updates, 0).set.failure?.cause ?? '', 'SQS is unavailable')
      }).pipe(Effect.provide(Layer.mock(RunRepository, runs.mock)))
    },
  )
})
