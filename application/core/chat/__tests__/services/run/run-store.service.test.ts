import { assert, describe, it } from '@effect/vitest'
import { Array as Arr, Cause, DateTime, Effect, Option, Ref, Struct } from 'effect'

import { activeRunStatuses as indexedRunStatuses } from '@app-template/kernel/data'
import { assertSchemaEquals, encodeRow, epoch } from '@app-template/packages/testing'

import type { RunEntitySelectWhere } from '#chat/data/run.entity'
import {
  activeRunStatuses,
  Run,
  RunNotFoundError,
  type RunStatus,
} from '#chat/domain/run/run.model'
import { RunMove } from '#chat/domain/run/run-move'
import { RunStore, type RunWhere } from '#chat/services/run/run-store.service'
import {
  assistantMessageAt,
  buildRunAt,
  owner,
  queuedRun,
  runUsage,
} from '#testing/chat/chat.test-fixture'
import { layerChatTest } from '#testing/chat/chat.test-layer'
import { recordRunWrites } from '#testing/chat/chat-repository.test-fake'

/** Each move, the status it leaves from and the status it writes. */
const moves: ReadonlyArray<{
  readonly name: string
  readonly from: RunStatus
  readonly to: RunStatus
  readonly move: (run: Run) => Effect.Effect<Run>
}> = [
  { name: 'start', from: 'queued', to: 'generating', move: RunMove.start },
  {
    name: 'complete',
    from: 'generating',
    to: 'done',
    move: (run) => RunMove.complete(run, assistantMessageAt(1, 'Sure.').id, runUsage),
  },
  {
    name: 'fail',
    from: 'queued',
    to: 'failed',
    move: (run) => RunMove.fail(run, Cause.fail('SQS is unavailable')),
  },
]

/** Each read a where names, and the key alone its not-found error keeps. */
const reads: ReadonlyArray<{
  readonly name: string
  readonly where: RunWhere
  readonly key: RunNotFoundError['where']
}> = [
  {
    name: 'id',
    where: { id: queuedRun.id, chatId: queuedRun.chatId, userId: queuedRun.userId },
    key: { id: queuedRun.id },
  },
  {
    name: 'user message',
    where: {
      userMessageId: queuedRun.userMessageId,
      chatId: queuedRun.chatId,
      userId: queuedRun.userId,
      status: activeRunStatuses,
    },
    key: { userMessageId: queuedRun.userMessageId },
  },
]

describe('RunStore', () => {
  /*
   * The model and the table each declare the active statuses and no call hands one to the other,
   * so no type compares them: diverged, the busy rule lets through an ask the partial unique
   * index refuses, or the index stores two active Runs of a chat.
   */
  it('holds as active the statuses the partial unique index holds', () => {
    assert.sameMembers([...activeRunStatuses], [...indexedRunStatuses])
  })

  describe('update', () => {
    it.effect.each(moves)(
      'by $name writes the $to Run under the status it was read in',
      ({ from, to, move }) => {
        const run = buildRunAt(from)
        const runs = recordRunWrites()
        return Effect.gen(function* () {
          const service = yield* RunStore

          const moved = yield* service.update(run, yield* move(run))

          assert.strictEqual(moved.status, to)
          assert.deepStrictEqual(
            Arr.map(yield* runs.updates, ({ set, where }) => ({ status: set.status, where })),
            [{ status: to, where: { id: run.id, status: from } }],
          )
        }).pipe(Effect.provide(layerChatTest({ runs: runs.mock })))
      },
    )

    it.effect('of a Run moved since it was read dies on the guard in the write', () => {
      const runs = recordRunWrites()
      const layer = layerChatTest({
        runs: {
          update: (set, where) =>
            runs.mock.update(set, where).pipe(Effect.andThen(Effect.die('no run was updated'))),
        },
      })
      return Effect.gen(function* () {
        const service = yield* RunStore
        const started = yield* RunMove.start(queuedRun)

        const defect = yield* service
          .update(queuedRun, started)
          .pipe(Effect.catchDefect((defect) => Effect.succeed(defect)))

        assert.strictEqual(defect, 'no run was updated')
        assert.deepStrictEqual(
          Arr.map(yield* runs.updates, ({ where }) => where),
          [{ id: queuedRun.id, status: 'queued' }],
        )
      }).pipe(Effect.provide(layer))
    })

    it.effect('writes a Run as read with its updatedAt moved to now', () => {
      const runs = recordRunWrites()
      return Effect.gen(function* () {
        const service = yield* RunStore
        const read = new Run({ ...queuedRun, updatedAt: DateTime.makeUnsafe('2026-11-09T00:00Z') })
        const failed = yield* RunMove.fail(read, Cause.fail('529 overloaded'))

        const moved = yield* service.update(read, failed)

        assert.deepStrictEqual(moved.updatedAt, epoch)
        assert.deepStrictEqual(
          Arr.map(yield* runs.updates, ({ set }) =>
            Struct.pick(set, ['status', 'failure', 'updatedAt']),
          ),
          [
            {
              status: 'failed',
              failure: Option.getOrThrow(failed.failure),
              updatedAt: DateTime.toDateUtc(epoch),
            },
          ],
        )
      }).pipe(Effect.provide(layerChatTest({ runs: runs.mock })))
    })
  })

  describe('getOne', () => {
    it.effect('reads a Run only under the user its where names', () => {
      const filters = Ref.makeUnsafe<ReadonlyArray<RunEntitySelectWhere>>([])
      const layer = layerChatTest({
        runs: {
          selectOne: (read) =>
            Ref.update(filters, (all) => Arr.append(all, read)).pipe(
              Effect.andThen(encodeRow(Run)(queuedRun)),
            ),
        },
      })
      return Effect.gen(function* () {
        const service = yield* RunStore

        yield* service.getOne({ id: queuedRun.id, chatId: queuedRun.chatId, userId: owner })

        assert.deepStrictEqual(
          Arr.map(yield* Ref.get(filters), ({ userId }) => userId),
          [owner],
        )
      }).pipe(Effect.provide(layer))
    })

    it.effect.each(reads)(
      'by $name the database finds none of fails RunNotFoundError by its key alone',
      ({ where, key }) =>
        Effect.gen(function* () {
          const service = yield* RunStore

          const error = yield* service.getOne(where).pipe(Effect.flip)

          assertSchemaEquals(RunNotFoundError, error, new RunNotFoundError({ where: key }))
        }).pipe(Effect.provide(layerChatTest({ runs: { selectOne: () => Effect.succeedNone } }))),
    )
  })
})
