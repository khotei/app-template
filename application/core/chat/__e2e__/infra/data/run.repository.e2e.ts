import { assert, describe, it } from '@effect/vitest'
import { Cause, DateTime, Effect, Exit, Layer, Struct } from 'effect'
import { TestClock } from 'effect/testing'

import { UserId } from '@app-template/application/user/domain'
import {
  chats,
  DatabaseClient,
  type MessageColumns,
  messages as messageTable,
  users,
} from '@app-template/kernel/data'
import { DatabaseClientTest } from '@app-template/kernel/data/testing/e2e'
import { DbTransaction } from '@app-template/packages/db'
import { SchemaModel } from '@app-template/packages/schema'
import { assertSchemaEquals, epoch } from '@app-template/packages/testing'

import { ChatId } from '#chat/domain/chat/chat.util'
import { MessageId } from '#chat/domain/message/message.util'
import { RunFactory } from '#chat/domain/run/run-factory'
import {
  type ActiveRun,
  CompletedRun,
  FailedRun,
  QueuedRun,
  Run,
  RunNotFoundError,
  StartedRun,
} from '#chat/domain/run/run.model'
import { RunRepository } from '#chat/infra/data/run.repository'

const RepositoryTest = Layer.merge(RunRepository.layer, DbTransaction.layer).pipe(
  Layer.provideMerge(DatabaseClientTest),
)

const seededAt = DateTime.toDateUtc(DateTime.makeUnsafe('2026-11-09T00:00:00.123Z'))

const userId = UserId.make('0192d4e0-7b3a-7c00-8000-0000000000a0')
const strangerId = UserId.make('0192d4e0-7b3a-7c00-8000-0000000000af')
const chatId = ChatId.make('0192d4e0-7b3a-7c00-8000-0000000000a1')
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

/** A new queued Run of `userMessage`, not stored. */
const createQueued = SchemaModel.generateMinted(QueuedRun).pipe(
  Effect.map((minted) => RunFactory.createFirstRun(userMessageOfRun, minted)),
)

/** What ended each Run a case fails. */
const overloaded = Cause.fail('529 overloaded')

/** `userMessage` as its Run names it. */
const userMessageOfRun = { chatId, id: userMessageId, userId }

/** The time an update writes a second after the Run it moves was stored. */
const movedAt = DateTime.makeUnsafe(1000)

const usage = {
  cacheReadTokens: 100,
  cacheWriteTokens: 20,
  model: 'claude-sonnet-5-5',
  outputTokens: 5,
  promptTokens: 130,
}

/** The user, the chat, the user message a Run answers, and the assistant's reply to it. */
const seed = Effect.gen(function* () {
  const db = yield* DatabaseClient
  yield* db.insert(users).values({ createdAt: seededAt, id: userId })
  yield* db.insert(chats).values({
    createdAt: seededAt,
    id: chatId,
    title: null,
    updatedAt: seededAt,
    userId,
  })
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
      const queued = yield* runs.insert(yield* createQueued)
      return { from: queued, to: RunFactory.moveToStarted(queued) }
    }),
    name: 'queued → started',
  },
  {
    arrow: Effect.gen(function* () {
      const runs = yield* RunRepository
      const queued = yield* runs.insert(yield* createQueued)
      return { from: queued, to: RunFactory.moveToFailed(queued, overloaded) }
    }),
    name: 'queued → failed',
  },
  {
    arrow: Effect.gen(function* () {
      const runs = yield* RunRepository
      const started = yield* runs.insert(RunFactory.moveToStarted(yield* createQueued))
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
      const started = yield* runs.insert(RunFactory.moveToStarted(yield* createQueued))
      return { from: started, to: RunFactory.moveToFailed(started, overloaded) }
    }),
    name: 'started → failed',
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

          const queued = yield* createQueued

          const inserted = yield* runs.insert(queued)

          assert.strictEqual(inserted, queued)
          assert.deepStrictEqual(yield* runs.getOne(keyOf(queued)), queued)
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
        yield* runs.insert(yield* createQueued)

        const exit = yield* runs.insert(yield* createQueued).pipe(Effect.exit)

        assert.isTrue(Exit.hasDies(exit))
        assert.strictEqual(yield* runs.count({ userId }), 1)
      }).pipe(Effect.provide(RepositoryTest)),
    )

    it.effect('stores a failed Run as the failed Run getOne reads', () =>
      Effect.gen(function* () {
        const runs = yield* RunRepository
        yield* seed

        const failed = yield* runs.insert(
          new FailedRun({
            ...(yield* createQueued),
            failure: { cause: '529 overloaded' },
            status: 'failed',
          }),
        )

        assert.deepStrictEqual(yield* runs.getOne(keyOf(failed)), failed)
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
        const failed = RunFactory.moveToFailed(yield* createQueued, overloaded)
        const queued = yield* createQueued

        const inserted = yield* runs.insert([failed, queued])
        yield* runs.insert([])

        assert.deepStrictEqual(inserted, [failed, queued])
        assert.deepStrictEqual(yield* runs.getOne(keyOf(failed)), failed)
        assert.deepStrictEqual(yield* runs.getOne(keyOf(queued)), queued)
      }).pipe(Effect.provide(RepositoryTest)),
    )

    it.effect('with a second active Run of one chat dies, storing none of the list', () =>
      Effect.gen(function* () {
        const runs = yield* RunRepository
        yield* seed

        const exit = yield* runs
          .insert([yield* createQueued, yield* createQueued])
          .pipe(Effect.exit)

        assert.isTrue(Exit.hasDies(exit))
        assert.strictEqual(yield* runs.count({ userId }), 0)
      }).pipe(Effect.provide(RepositoryTest)),
    )
  })

  describe('getOne', () => {
    it.effect(
      "reads a Run by its id in its chat for its owner, and fails RunNotFoundError by its id alone for a stranger's",
      () =>
        Effect.gen(function* () {
          const runs = yield* RunRepository
          yield* seed
          const queued = yield* runs.insert(yield* createQueued)

          const owned = yield* runs.getOne(keyOf(queued))
          const foreign = yield* runs
            .getOne({ ...keyOf(queued), userId: strangerId })
            .pipe(Effect.flip)

          assert.deepStrictEqual(owned, queued)
          assertSchemaEquals(
            RunNotFoundError,
            foreign,
            new RunNotFoundError({ where: { id: queued.id } }),
          )
        }).pipe(Effect.provide(RepositoryTest)),
    )

    it.effect('reads a completed Run by its id', () =>
      Effect.gen(function* () {
        const runs = yield* RunRepository
        yield* seed
        const completed = yield* runs.insert(
          RunFactory.moveToCompleted(RunFactory.moveToStarted(yield* createQueued), {
            assistantMessageId: replyId,
            usage,
          }),
        )

        const read = yield* runs.getOne(keyOf(completed))

        assert.instanceOf(read, CompletedRun)
        assert.deepStrictEqual(read, completed)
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
          yield* TestClock.adjust('1 second')

          const written = yield* runs.update(to, { status: [from.status] })

          const stored = yield* runs.getOne(keyOf(from))
          assert.deepStrictEqual(Struct.omit(stored, ['updatedAt']), Struct.omit(to, ['updatedAt']))
          assert.deepStrictEqual(stored.updatedAt, movedAt)
          assert.instanceOf<Run>(written, Run.cases[to.status])
          assert.deepStrictEqual(written, stored)
        }).pipe(Effect.provide(RepositoryTest)),
    )

    it.effect(
      "dies once a rival's write moved the Run from the status it was read in, writing nothing",
      () =>
        Effect.gen(function* () {
          const runs = yield* RunRepository
          yield* seed
          const queued = yield* runs.insert(yield* createQueued)
          const failed = RunFactory.moveToFailed(queued, overloaded)
          yield* runs.update(failed, { status: [queued.status] })

          const exit = yield* runs
            .update(RunFactory.moveToFailed(queued, Cause.fail('SQS is unavailable')), {
              status: [queued.status],
            })
            .pipe(Effect.exit)

          assert.isTrue(Exit.hasDies(exit))
          assert.deepStrictEqual(yield* runs.getOne(keyOf(queued)), failed)
        }).pipe(Effect.provide(RepositoryTest)),
    )

    it.effect(
      'writes no column only the insert sets, though the Run holds others, and answers the Run stored',
      () =>
        Effect.gen(function* () {
          const runs = yield* RunRepository
          yield* seed
          const queued = yield* runs.insert(yield* createQueued)
          const started = new StartedRun({
            ...RunFactory.moveToStarted(queued),
            createdAt: movedAt,
            userMessageId: replyId,
          })

          const written = yield* runs.update(started, { status: [queued.status] })

          assert.deepStrictEqual(written, yield* runs.getOne(keyOf(queued)))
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

    it.effect('with no where writes over the status a rival left', () =>
      Effect.gen(function* () {
        const runs = yield* RunRepository
        yield* seed
        const queued = yield* runs.insert(yield* createQueued)
        yield* runs.update(RunFactory.moveToFailed(queued, overloaded))

        const written = yield* runs
          .update(RunFactory.moveToFailed(queued, Cause.fail('SQS is unavailable')))
          .pipe(Effect.map(({ failure }) => failure.cause))

        assert.include(written, 'SQS is unavailable')
      }).pipe(Effect.provide(RepositoryTest)),
    )

    it.effect(
      'of a list writes each Run in the order given, its where held for each: one refused dies, and a transaction takes the others back',
      () =>
        Effect.gen(function* () {
          const runs = yield* RunRepository
          const transaction = yield* DbTransaction
          yield* seed
          const older = RunFactory.moveToFailed(yield* createQueued, overloaded)
          const newer = yield* createQueued
          yield* runs.insert([older, newer])
          const failed = [RunFactory.moveToFailed(newer, overloaded), older]

          const exit = yield* runs
            .update(failed, { status: ['queued'] })
            .pipe(transaction.run, Effect.exit)
          const kept = yield* runs.getOne(keyOf(newer))
          const written = yield* runs.update(failed)

          assert.isTrue(Exit.hasDies(exit))
          assert.deepStrictEqual(kept, newer)
          assert.deepStrictEqual(written, failed)
          assert.deepStrictEqual(yield* runs.getOne(keyOf(newer)), written[0])
        }).pipe(Effect.provide(RepositoryTest)),
    )

    it.effect('to completed stores the reply and its usage, read back as the completed Run', () =>
      Effect.gen(function* () {
        const runs = yield* RunRepository
        yield* seed
        const started = yield* runs.insert(RunFactory.moveToStarted(yield* createQueued))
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
        assert.deepStrictEqual(yield* runs.getOne(keyOf(started)), completed)
      }).pipe(Effect.provide(RepositoryTest)),
    )
  })

  describe('count', () => {
    it.effect("counts the one user's Runs in the statuses its where lists, no other's", () =>
      Effect.gen(function* () {
        const runs = yield* RunRepository
        yield* seed
        yield* runs.insert(yield* createQueued)

        const active = yield* runs.count({ status: ['queued', 'started'], userId })
        const finished = yield* runs.count({ status: ['completed', 'failed'], userId })
        const strangers = yield* runs.count({ status: ['queued', 'started'], userId: strangerId })

        assert.deepStrictEqual([active, finished, strangers], [1, 0, 0])
      }).pipe(Effect.provide(RepositoryTest)),
    )
  })
})
