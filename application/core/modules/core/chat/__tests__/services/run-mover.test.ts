import { assert, describe, it } from '@effect/vitest'
import { Cause, DateTime, Effect } from 'effect'
import { Spy } from 'effect/testing'

import {
  type ActiveRun,
  CompletedRun,
  FailedRun,
  type Run,
  RunFinishedError,
  RunNotFoundError,
  RunStartedError,
  StartedRun,
} from '@app-template/domain/chat'
import {
  cancelledRun,
  chatId,
  completedRun,
  failedRun,
  owner,
  queuedRun,
  startedRun,
} from '@app-template/domain/chat/testing'
import { assertSchemaEquals, ranWith } from '@app-template/packages/testing'

import type { RunWhere } from '#chat/infra/data/run.repository'
import { RunMover } from '#chat/services/run-mover'
import { recordRunWrites } from '#testing/chat/chat-repository.test-fake'
import { layerChatTest } from '#testing/chat/chat.test-layer'
import { runMoves } from '#testing/chat/chat.test-util'

/** The time each write stores, past the Runs', so a Run as stored differs from the one handed. */
const writtenAt = DateTime.makeUnsafe(1000)

const unanswered = Cause.fail('no answer')

const where = { chatId, id: queuedRun.id, userId: owner }

/** The Run's writes kept, each read finding `stored`, or no Run. */
function moverRepositories(stored?: Run) {
  const writes = recordRunWrites({ writtenAt })
  const getOne = Spy.effect((read: RunWhere) =>
    stored === undefined
      ? Effect.fail(new RunNotFoundError({ id: read.id }))
      : Effect.succeed(stored),
  )
  return {
    layer: layerChatTest({ runs: { ...writes.mock, getOne } }),
    reads: ranWith(getOne),
    updates: writes.updates,
  }
}

describe('RunMover', () => {
  describe('start', () => {
    it.effect('returns a queued Run started as stored, under the status it left, unread', () => {
      const { layer, reads, updates } = moverRepositories(queuedRun)
      return Effect.gen(function* () {
        const mover = yield* RunMover

        const started = yield* mover.start(queuedRun)

        assert.deepStrictEqual(started, new StartedRun({ ...startedRun, updatedAt: writtenAt }))
        assert.deepStrictEqual(yield* updates, [{ run: startedRun, where: { status: ['queued'] } }])
        assert.deepStrictEqual(yield* reads, [])
      }).pipe(Effect.provide(layer))
    })

    it.effect('of a Run found started fails RunStartedError, storing it failed', () => {
      const { layer, updates } = moverRepositories(startedRun)
      return Effect.gen(function* () {
        const mover = yield* RunMover

        const error = yield* mover.start(startedRun).pipe(Effect.flip)

        assert.instanceOf(error, RunStartedError)
        assert.strictEqual(error.id, startedRun.id)
        assert.deepStrictEqual(runMoves(yield* updates), ['started → failed'])
      }).pipe(Effect.provide(layer))
    })

    it.effect.each<{ readonly run: Run }>([
      { run: completedRun },
      { run: failedRun },
      { run: cancelledRun },
    ])('of a $run.status Run fails RunFinishedError, writing nothing', ({ run }) => {
      const { layer, updates } = moverRepositories(run)
      return Effect.gen(function* () {
        const mover = yield* RunMover

        const error = yield* mover.start(run).pipe(Effect.flip)

        assertSchemaEquals(
          RunFinishedError,
          error,
          new RunFinishedError({ id: run.id, status: run.status }),
        )
        assert.deepStrictEqual(yield* updates, [])
      }).pipe(Effect.provide(layer))
    })
  })

  describe('complete', () => {
    it.effect('returns the completed Run as stored, written while it is started', () => {
      const { layer, updates } = moverRepositories()
      return Effect.gen(function* () {
        const mover = yield* RunMover

        const completed = yield* mover.complete(completedRun)

        assert.deepStrictEqual(
          completed,
          new CompletedRun({ ...completedRun, updatedAt: writtenAt }),
        )
        assert.deepStrictEqual(yield* updates, [
          { run: completedRun, where: { status: ['started'] } },
        ])
      }).pipe(Effect.provide(layer))
    })
  })

  describe('cancel', () => {
    it.effect.each<{ readonly run: Run }>([{ run: queuedRun }, { run: startedRun }])(
      'stores the $run.status Run it reads cancelled, under the status it was read in',
      ({ run }) => {
        const { layer, reads, updates } = moverRepositories(run)
        return Effect.gen(function* () {
          const mover = yield* RunMover

          yield* mover.cancel(where)

          assert.deepStrictEqual(yield* reads, [where])
          assert.deepStrictEqual(yield* updates, [
            { run: cancelledRun, where: { status: [run.status] } },
          ])
        }).pipe(Effect.provide(layer))
      },
    )

    it.effect('of a Run that has ended fails RunFinishedError, writing nothing', () => {
      const { layer, updates } = moverRepositories(completedRun)
      return Effect.gen(function* () {
        const mover = yield* RunMover

        const error = yield* mover.cancel(where).pipe(Effect.flip)

        assertSchemaEquals(
          RunFinishedError,
          error,
          new RunFinishedError({ id: completedRun.id, status: completedRun.status }),
        )
        assert.deepStrictEqual(yield* updates, [])
      }).pipe(Effect.provide(layer))
    })
  })

  describe('fail', () => {
    it.effect.each<{ readonly run: ActiveRun }>([{ run: queuedRun }, { run: startedRun }])(
      'returns the $run.status Run failed as stored, with the text of the cause',
      ({ run }) => {
        const { layer, reads, updates } = moverRepositories(run)
        return Effect.gen(function* () {
          const mover = yield* RunMover

          const failed = yield* mover.fail(run, unanswered)

          const stored = new FailedRun({
            ...run,
            failure: { cause: Cause.pretty(unanswered) },
            status: 'failed',
          })
          assert.deepStrictEqual(failed, new FailedRun({ ...stored, updatedAt: writtenAt }))
          assert.deepStrictEqual(yield* reads, [where])
          assert.deepStrictEqual(yield* updates, [{ run: stored, where: { status: [run.status] } }])
        }).pipe(Effect.provide(layer))
      },
    )

    it.effect(
      'writes a Run a worker started meanwhile only under the status it was given in',
      () => {
        const { layer, updates } = moverRepositories(startedRun)
        return Effect.gen(function* () {
          const mover = yield* RunMover

          yield* mover.fail(queuedRun, unanswered)

          assert.deepStrictEqual(runMoves(yield* updates), ['queued → failed'])
        }).pipe(Effect.provide(layer))
      },
    )

    it.effect.each<{ readonly stored: Run }>([
      { stored: completedRun },
      { stored: failedRun },
      { stored: cancelledRun },
    ])('returns a Run found $stored.status as stored, writing nothing', ({ stored }) => {
      const { layer, updates } = moverRepositories(stored)
      return Effect.gen(function* () {
        const mover = yield* RunMover

        assert.deepStrictEqual(yield* mover.fail(startedRun, unanswered), stored)
        assert.deepStrictEqual(yield* updates, [])
      }).pipe(Effect.provide(layer))
    })

    it.effect('returns a Run that is gone as given, writing nothing', () => {
      const { layer, updates } = moverRepositories()
      return Effect.gen(function* () {
        const mover = yield* RunMover

        assert.deepStrictEqual(yield* mover.fail(startedRun, unanswered), startedRun)
        assert.deepStrictEqual(yield* updates, [])
      }).pipe(Effect.provide(layer))
    })
  })
})
