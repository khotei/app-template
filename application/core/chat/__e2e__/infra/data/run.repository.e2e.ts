import { assert, describe, it } from '@effect/vitest'
import { Array as Arr, Cause, DateTime, Effect, Exit, Layer, Schema, Struct } from 'effect'

import { UserId } from '@app-template/application/user/domain'
import {
  chats,
  DatabaseClient,
  type MessageColumns,
  messages as messageTable,
  users,
} from '@app-template/kernel/data'
import { DatabaseClientTest } from '@app-template/kernel/data/testing/e2e'
import { assertSchemaEquals, epoch } from '@app-template/packages/testing'

import { ChatId } from '#chat/domain/chat/chat.util'
import { MessageId } from '#chat/domain/message/message.util'
import { RunFactory } from '#chat/domain/run/run-factory'
import {
  type ActiveRun,
  FailedRun,
  type QueuedRun,
  Run,
  RunNotFoundError,
  StartedRun,
} from '#chat/domain/run/run.model'
import { RunRepository, RunsNotUpdatedError } from '#chat/infra/data/run.repository'

const RepositoryTest = RunRepository.layer.pipe(Layer.provideMerge(DatabaseClientTest))

const seededAt = DateTime.toDateUtc(DateTime.makeUnsafe('2026-11-09T00:00:00.123Z'))

const userId = UserId.make('0192d4e0-7b3a-7c00-8000-0000000000a0')
const strangerId = UserId.make('0192d4e0-7b3a-7c00-8000-0000000000af')
const chatId = ChatId.make('0192d4e0-7b3a-7c00-8000-0000000000a1')
const otherChatId = ChatId.make('0192d4e0-7b3a-7c00-8000-0000000000a3')
const userMessageId = MessageId.make('0192d4e0-7b3a-7c00-8000-0000000000a2')
const replyId = MessageId.make('0192d4e0-7b3a-7c00-8000-0000000000a9')

const userMessage = {
  author: 'user',
  chatId,
  createdAt: seededAt,
  id: userMessageId,
  text: 'Hi',
  userId,
} satisfies MessageColumns

/** What ended each Run a case fails. */
const overloaded = Cause.fail('529 overloaded')

/** `userMessage` as its Run names it. */
const userMessageOfRun = { chatId, userId, userMessageId }

/** A second before `epoch`, the time an update writes: when an arrow's Run was made. */
const madeAt = DateTime.makeUnsafe(-1000)

const usage = {
  cacheReadTokens: 100,
  cacheWriteTokens: 20,
  model: 'claude-sonnet-5-5',
  outputTokens: 5,
  promptTokens: 130,
}

/** A new queued Run of `userMessage`, not stored. */
const newQueued = RunFactory.buildQueuedRun(userMessageOfRun)

/** A queued Run of `userMessage` made at `madeAt`, not stored. */
const newEarlier = RunFactory.buildQueuedRun({
  ...userMessageOfRun,
  createdAt: madeAt,
  updatedAt: madeAt,
})

/** The user and two chats of theirs, in one the user message a Run answers and the reply to it. */
const seed = Effect.gen(function* () {
  const db = yield* DatabaseClient
  yield* db.insert(users).values({ createdAt: seededAt, id: userId })
  yield* db.insert(chats).values(
    Arr.map([chatId, otherChatId], (id) => ({
      createdAt: seededAt,
      id,
      title: null,
      updatedAt: seededAt,
      userId,
    })),
  )
  yield* db
    .insert(messageTable)
    .values([userMessage, { ...userMessage, author: 'assistant', id: replyId, text: 'Hello' }])
})

/** The row the database holds for the Run `id`, its columns as stored. */
const rowOf = Effect.fnUntraced(function* (id: string) {
  const db = yield* DatabaseClient
  return yield* db.query.runs.findFirst({ where: { id } })
})

/**
 * One row per arrow: the Run it starts at, stored by an insert as a write before it leaves it, and
 * the Run its factory makes of it.
 */
const arrows: ReadonlyArray<{
  readonly name: string
  readonly arrow: Effect.Effect<
    { readonly from: ActiveRun; readonly to: Run },
    never,
    RunRepository
  >
}> = [
  {
    arrow: Effect.gen(function* () {
      const runs = yield* RunRepository
      const created = yield* newEarlier
      const queued = yield* runs.insert(created)
      return { from: queued, to: RunFactory.moveToStarted(queued) }
    }),
    name: 'queued → started',
  },
  {
    arrow: Effect.gen(function* () {
      const runs = yield* RunRepository
      const created = yield* newEarlier
      const queued = yield* runs.insert(created)
      return { from: queued, to: RunFactory.moveToFailed(queued, overloaded) }
    }),
    name: 'queued → failed',
  },
  {
    arrow: Effect.gen(function* () {
      const runs = yield* RunRepository
      const created = yield* newEarlier
      const started = yield* runs.insert(RunFactory.moveToStarted(created))
      return {
        from: started,
        to: RunFactory.moveToCompleted(started, { assistantMessageId: replyId, usage }),
      }
    }),
    name: 'started → completed',
  },
  {
    arrow: Effect.gen(function* () {
      const runs = yield* RunRepository
      const created = yield* newEarlier
      const started = yield* runs.insert(RunFactory.moveToStarted(created))
      return { from: started, to: RunFactory.moveToFailed(started, overloaded) }
    }),
    name: 'started → failed',
  },
  {
    arrow: Effect.gen(function* () {
      const runs = yield* RunRepository
      const created = yield* newEarlier
      const queued = yield* runs.insert(created)
      return { from: queued, to: RunFactory.moveToCancelled(queued) }
    }),
    name: 'queued → cancelled',
  },
  {
    arrow: Effect.gen(function* () {
      const runs = yield* RunRepository
      const created = yield* newEarlier
      const started = yield* runs.insert(RunFactory.moveToStarted(created))
      return { from: started, to: RunFactory.moveToCancelled(started) }
    }),
    name: 'started → cancelled',
  },
]

/** The Run `run` names, read back under its chat and user. */
const keyOf = (run: Run) => ({ chatId, id: run.id, userId })

describe('RunRepository', () => {
  describe('insert', () => {
    it.effect(
      'stores the three columns a queued Run never fills as null, and returns the Run it was handed, which getOne reads',
      () =>
        Effect.gen(function* () {
          const runs = yield* RunRepository
          yield* seed
          const queued = yield* newQueued

          const inserted = yield* runs.insert(queued)

          assert.strictEqual(inserted, queued)
          assertSchemaEquals(Run, yield* runs.getOne(keyOf(queued)), queued)
          const row = yield* rowOf(queued.id)
          assert.deepStrictEqual(
            row && Struct.pick(row, ['assistantMessageId', 'failure', 'usage']),
            { assistantMessageId: null, failure: null, usage: null },
          )
        }).pipe(Effect.provide(RepositoryTest)),
    )

    it.effect('dies on a second active Run of one chat, storing none', () =>
      Effect.gen(function* () {
        const runs = yield* RunRepository
        yield* seed
        const first = yield* newQueued
        yield* runs.insert(first)
        const second = yield* newQueued

        const exit = yield* runs.insert(second).pipe(Effect.exit)

        assert.isTrue(Exit.hasDies(exit))
        assert.strictEqual(yield* runs.count({ userId }), 1)
      }).pipe(Effect.provide(RepositoryTest)),
    )

    it.effect('stores a failed Run as the failed Run getOne reads', () =>
      Effect.gen(function* () {
        const runs = yield* RunRepository
        yield* seed
        const created = yield* newQueued

        const failed = yield* runs.insert(
          new FailedRun({ ...created, failure: { cause: '529 overloaded' }, status: 'failed' }),
        )

        assertSchemaEquals(Run, yield* runs.getOne(keyOf(failed)), failed)
        const row = yield* rowOf(failed.id)
        assert.deepStrictEqual(row && Struct.pick(row, ['failure', 'status']), {
          failure: { cause: '529 overloaded' },
          status: 'failed',
        })
      }).pipe(Effect.provide(RepositoryTest)),
    )
  })

  describe('insert of a list', () => {
    it.effect('stores Runs of several statuses, and none of an empty list', () =>
      Effect.gen(function* () {
        const runs = yield* RunRepository
        yield* seed
        const created = yield* newQueued
        const failed = RunFactory.moveToFailed(created, overloaded)
        const queued = yield* newQueued

        const inserted = yield* runs.insert([failed, queued])
        yield* runs.insert([])

        assert.deepStrictEqual(inserted, [failed, queued])
        assertSchemaEquals(Run, yield* runs.getOne(keyOf(failed)), failed)
        assertSchemaEquals(Run, yield* runs.getOne(keyOf(queued)), queued)
      }).pipe(Effect.provide(RepositoryTest)),
    )

    it.effect('with a second active Run of one chat dies, storing none of the list', () =>
      Effect.gen(function* () {
        const runs = yield* RunRepository
        yield* seed
        const first = yield* newQueued
        const second = yield* newQueued

        const exit = yield* runs.insert([first, second]).pipe(Effect.exit)

        assert.isTrue(Exit.hasDies(exit))
        assert.strictEqual(yield* runs.count({ userId }), 0)
      }).pipe(Effect.provide(RepositoryTest)),
    )
  })

  describe('getOne', () => {
    it.effect(
      "reads a Run by its id in its chat for its owner, and fails RunNotFoundError by its id alone for another chat's or another user's",
      () =>
        Effect.gen(function* () {
          const runs = yield* RunRepository
          yield* seed
          const created = yield* newQueued
          const queued = yield* runs.insert(created)

          const owned = yield* runs.getOne(keyOf(queued))
          const elsewhere = yield* runs
            .getOne({ ...keyOf(queued), chatId: otherChatId })
            .pipe(Effect.flip)
          const foreign = yield* runs
            .getOne({ ...keyOf(queued), userId: strangerId })
            .pipe(Effect.flip)

          assertSchemaEquals(Run, owned, queued)
          for (const error of [elsewhere, foreign]) {
            assertSchemaEquals(RunNotFoundError, error, new RunNotFoundError({ id: queued.id }))
          }
        }).pipe(Effect.provide(RepositoryTest)),
    )
  })

  describe('update', () => {
    it.effect.each(arrows)(
      "$name stores the factory's Run but for updatedAt, moved to now, under the status it was read in, and answers the Run stored",
      ({ arrow }) =>
        Effect.gen(function* () {
          const runs = yield* RunRepository
          yield* seed
          const { from, to } = yield* arrow

          const written = yield* runs.update(to, { status: [from.status] })

          const stored = yield* runs.getOne(keyOf(from))
          assertSchemaEquals(Run, stored, Run.make({ ...to, updatedAt: epoch }))
          assert.instanceOf<Run>(written, Run.cases[to.status])
          assertSchemaEquals(Run, written, stored)
        }).pipe(Effect.provide(RepositoryTest)),
    )

    it.effect(
      "dies once a rival's write moved the Run from the status it was read in, writing nothing",
      () =>
        Effect.gen(function* () {
          const runs = yield* RunRepository
          yield* seed
          const created = yield* newQueued
          const queued = yield* runs.insert(created)
          const failed = RunFactory.moveToFailed(queued, overloaded)
          yield* runs.update(failed, { status: [queued.status] })

          const defect = yield* runs
            .update(RunFactory.moveToFailed(queued, Cause.fail('SQS is unavailable')), {
              status: [queued.status],
            })
            .pipe(Effect.catchDefect((defect) => Effect.succeed(defect)))

          assert.instanceOf(defect, RunsNotUpdatedError)
          assert.deepStrictEqual(defect.missed, [{ id: queued.id, where: { status: ['queued'] } }])
          assertSchemaEquals(Run, yield* runs.getOne(keyOf(queued)), failed)
        }).pipe(Effect.provide(RepositoryTest)),
    )

    it.effect(
      'writes no column only the insert sets, though the Run holds others, and answers the Run stored',
      () =>
        Effect.gen(function* () {
          const runs = yield* RunRepository
          yield* seed
          const created = yield* newQueued
          const queued = yield* runs.insert(created)
          const started = new StartedRun({
            ...RunFactory.moveToStarted(queued),
            createdAt: madeAt,
            userMessageId: replyId,
          })

          const written = yield* runs.update(started, { status: [queued.status] })

          assertSchemaEquals(Run, written, yield* runs.getOne(keyOf(queued)))
          const row = yield* rowOf(queued.id)
          assert.deepStrictEqual(
            row && Struct.pick(row, ['createdAt', 'id', 'status', 'userMessageId']),
            {
              createdAt: DateTime.toDateUtc(epoch),
              id: queued.id,
              status: 'started',
              userMessageId,
            },
          )
        }).pipe(Effect.provide(RepositoryTest)),
    )

    it.effect('of a list writes each Run and returns them in its order', () =>
      Effect.gen(function* () {
        const runs = yield* RunRepository
        yield* seed
        const created = yield* newQueued
        const older = RunFactory.moveToFailed(created, overloaded)
        const newer = yield* newQueued
        yield* runs.insert([older, newer])
        const newerFailed = RunFactory.moveToFailed(newer, overloaded)
        const olderAgain = RunFactory.moveToFailed(created, Cause.fail('SQS is unavailable'))

        const written = yield* runs.update([newerFailed, olderAgain])

        assertSchemaEquals(Schema.Array(Run), written, [newerFailed, olderAgain])
        assertSchemaEquals(Run, yield* runs.getOne(keyOf(newer)), newerFailed)
        assertSchemaEquals(Run, yield* runs.getOne(keyOf(created)), olderAgain)
      }).pipe(Effect.provide(RepositoryTest)),
    )

    it.effect('of a list whose Runs each have a where writes each under its own', () =>
      Effect.gen(function* () {
        const runs = yield* RunRepository
        yield* seed
        const created = yield* newQueued
        const failed = RunFactory.moveToFailed(created, overloaded)
        const queued = yield* newQueued
        yield* runs.insert([failed, queued])
        const started = RunFactory.moveToStarted(queued)
        const failedAgain = RunFactory.moveToFailed(created, Cause.fail('SQS is unavailable'))

        const written = yield* runs.update([
          { run: started, where: { status: [queued.status] } },
          { run: failedAgain, where: { status: [failed.status] } },
        ])

        assertSchemaEquals(Schema.Array(Run), written, [started, failedAgain])
        assertSchemaEquals(Run, yield* runs.getOne(keyOf(queued)), started)
        assertSchemaEquals(Run, yield* runs.getOne(keyOf(failed)), failedAgain)
      }).pipe(Effect.provide(RepositoryTest)),
    )

    it.effect(
      'of a list writes every Run its own where admits, then dies once, naming both it refuses',
      () =>
        Effect.gen(function* () {
          const runs = yield* RunRepository
          yield* seed
          const [refused, written, refusedToo] = yield* Effect.all(
            [newQueued, newQueued, newQueued],
            { concurrency: 1 },
          )
          const failed = (run: QueuedRun) => RunFactory.moveToFailed(run, overloaded)
          const failedAgain = (run: QueuedRun) =>
            RunFactory.moveToFailed(run, Cause.fail('SQS is unavailable'))
          yield* runs.insert([failed(refused), failed(written), failed(refusedToo)])
          const whileActive = { status: ['queued', 'started'] } as const
          const whileStarted = { status: ['started'] } as const

          const defect = yield* runs
            .update([
              { run: failedAgain(refused), where: whileStarted },
              { run: failedAgain(written), where: { status: ['failed'] } },
              { run: failedAgain(refusedToo), where: whileActive },
            ])
            .pipe(Effect.catchDefect((defect) => Effect.succeed(defect)))

          assert.instanceOf(defect, RunsNotUpdatedError)
          assert.deepStrictEqual(defect.missed, [
            { id: refused.id, where: whileStarted },
            { id: refusedToo.id, where: whileActive },
          ])
          assert.strictEqual(
            defect.message,
            `no row updated of Run ${refused.id} (while started), ${refusedToo.id} (while queued or started)`,
          )
          assertSchemaEquals(Run, yield* runs.getOne(keyOf(refused)), failed(refused))
          assertSchemaEquals(Run, yield* runs.getOne(keyOf(written)), failedAgain(written))
          assertSchemaEquals(Run, yield* runs.getOne(keyOf(refusedToo)), failed(refusedToo))
        }).pipe(Effect.provide(RepositoryTest)),
    )

    it.effect(
      'of a list under one where writes the Runs in it and dies naming the one past it',
      () =>
        Effect.gen(function* () {
          const runs = yield* RunRepository
          yield* seed
          const queued = yield* newQueued
          const created = yield* newQueued
          const failed = RunFactory.moveToFailed(created, overloaded)
          yield* runs.insert([failed, queued])
          const whileQueued = { status: ['queued'] } as const

          const defect = yield* runs
            .update([failed, RunFactory.moveToStarted(queued)], whileQueued)
            .pipe(Effect.catchDefect((defect) => Effect.succeed(defect)))

          assert.instanceOf(defect, RunsNotUpdatedError)
          assert.deepStrictEqual(defect.missed, [{ id: failed.id, where: whileQueued }])
          assertSchemaEquals(
            Run,
            yield* runs.getOne(keyOf(queued)),
            RunFactory.moveToStarted(queued),
          )
        }).pipe(Effect.provide(RepositoryTest)),
    )

    it.effect('to completed stores the reply and its usage, read back as the completed Run', () =>
      Effect.gen(function* () {
        const runs = yield* RunRepository
        yield* seed
        const created = yield* newQueued
        const started = yield* runs.insert(RunFactory.moveToStarted(created))
        const completed = RunFactory.moveToCompleted(started, {
          assistantMessageId: replyId,
          usage,
        })

        yield* runs.update(completed, { status: [started.status] })

        const row = yield* rowOf(started.id)
        assert.deepStrictEqual(
          row && Struct.pick(row, ['assistantMessageId', 'failure', 'status', 'usage']),
          { assistantMessageId: replyId, failure: null, status: 'completed', usage },
        )
        assertSchemaEquals(Run, yield* runs.getOne(keyOf(started)), completed)
      }).pipe(Effect.provide(RepositoryTest)),
    )
  })

  describe('count', () => {
    it.effect("counts the one user's Runs in the statuses its where lists, no other's", () =>
      Effect.gen(function* () {
        const runs = yield* RunRepository
        yield* seed
        const queued = yield* newQueued
        yield* runs.insert(queued)

        const active = yield* runs.count({ status: ['queued', 'started'], userId })
        const finished = yield* runs.count({ status: ['completed', 'failed'], userId })
        const strangers = yield* runs.count({ status: ['queued', 'started'], userId: strangerId })

        assert.deepStrictEqual([active, finished, strangers], [1, 0, 0])
      }).pipe(Effect.provide(RepositoryTest)),
    )

    it.effect('counts the Runs last written from the time its where names, that one included', () =>
      Effect.gen(function* () {
        const runs = yield* RunRepository
        yield* seed
        yield* runs.insert(yield* newEarlier)

        const from = yield* runs.count({ updatedAt: { from: madeAt }, userId })
        const past = yield* runs.count({
          updatedAt: { from: DateTime.addDuration(madeAt, '1 millis') },
          userId,
        })

        assert.deepStrictEqual({ from, past }, { from: 1, past: 0 })
      }).pipe(Effect.provide(RepositoryTest)),
    )
  })
})
