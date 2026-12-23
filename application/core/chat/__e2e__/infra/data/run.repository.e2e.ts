import { assert, describe, it } from '@effect/vitest'
import { DateTime, Effect, Exit, Layer, Struct } from 'effect'
import { TestClock } from 'effect/testing'

import { UserId } from '@app-template/application/user/domain'
import {
  chats,
  DatabaseClient,
  type MessageColumns,
  messages as messageTable,
  runs as runTable,
  users,
} from '@app-template/kernel/data'
import { DatabaseClientTest } from '@app-template/kernel/data/testing/e2e'
import { assertSchemaEquals, epoch, isUuidV7 } from '@app-template/packages/testing'

import { ChatId } from '#chat/domain/chat/chat.util'
import { MessageId } from '#chat/domain/message/message.util'
import { RunFactory, type RunMove } from '#chat/domain/run/run-factory'
import { FailedRun, type QueuedRun, RunNotFoundError, StartedRun } from '#chat/domain/run/run.model'
import { RunRepository } from '#chat/infra/data/run.repository'

const RepositoryTest = RunRepository.layer.pipe(Layer.provideMerge(DatabaseClientTest))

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

/** What a Run of `userMessage` is made of. */
const fields = { chatId, userId, userMessageId }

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

/** One row per arrow: the move, from the Run as read, and the columns its target fills. */
const arrows: ReadonlyArray<{
  readonly name: string
  readonly move: (queued: QueuedRun) => RunMove
}> = [
  {
    move: (queued) => ({ from: queued, to: RunFactory.start(queued) }),
    name: 'queued → started',
  },
  {
    move: (queued) => ({
      from: queued,
      to: new FailedRun({
        ...queued,
        failure: { cause: '529 overloaded' },
        status: 'failed',
      }),
    }),
    name: 'queued → failed',
  },
  {
    move: (queued) => {
      const started = new StartedRun({ ...queued, status: 'started' })
      return {
        from: started,
        to: RunFactory.complete(started, {
          assistantMessageId: replyId,
          usage,
        }),
      }
    },
    name: 'started → completed',
  },
  {
    move: (queued) => {
      const started = new StartedRun({ ...queued, status: 'started' })
      return {
        from: started,
        to: new FailedRun({
          ...started,
          failure: { cause: '529 overloaded' },
          status: 'failed',
        }),
      }
    },
    name: 'started → failed',
  },
]

/** The Run `queued` names, read back under its chat and user. */
const keyOf = (queued: QueuedRun) => ({ chatId, id: queued.id, userId })

/** The failed Run of `queued`, as a refused send writes it. */
const failedOf = (active: QueuedRun | StartedRun) =>
  new FailedRun({ ...active, failure: { cause: '529 overloaded' }, status: 'failed' })

describe('RunRepository', () => {
  describe('insert', () => {
    it.effect(
      'mints the id and the times, stores the three columns a queued Run never fills as null, and returns the Run getOne reads',
      () =>
        Effect.gen(function* () {
          const runs = yield* RunRepository
          yield* seed

          const queued = yield* runs.insert(fields)

          assert.isTrue(isUuidV7(queued.id))
          assert.deepStrictEqual(
            Struct.pick(queued, [
              'chatId',
              'createdAt',
              'status',
              'updatedAt',
              'userId',
              'userMessageId',
            ]),
            { ...fields, createdAt: epoch, status: 'queued', updatedAt: epoch },
          )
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
        yield* runs.insert(fields)

        const exit = yield* runs.insert(fields).pipe(Effect.exit)

        assert.isTrue(Exit.hasDies(exit))
        assert.strictEqual(yield* runs.count({ userId }), 1)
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
          const queued = yield* runs.insert(fields)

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
  })

  describe('getActive', () => {
    it.effect(
      "reads the user message's queued Run and, once started, its started Run, and fails RunNotFoundError by the message for another message's or once it is settled",
      () =>
        Effect.gen(function* () {
          const runs = yield* RunRepository
          yield* seed
          const queued = yield* runs.insert(fields)
          const otherMessageId = MessageId.make('0192d4e0-7b3a-7c00-8000-0000000000ae')

          const own = yield* runs.getActive(fields)
          const other = yield* runs
            .getActive({ ...fields, userMessageId: otherMessageId })
            .pipe(Effect.flip)
          const started = RunFactory.start(queued)
          yield* runs.move({ from: queued, to: started })
          const ownStarted = yield* runs.getActive(fields)
          yield* runs.move({ from: started, to: failedOf(started) })
          const settled = yield* runs.getActive(fields).pipe(Effect.flip)

          assert.deepStrictEqual(own, queued)
          assert.deepStrictEqual(ownStarted, started)
          assertSchemaEquals(
            RunNotFoundError,
            other,
            new RunNotFoundError({ where: { userMessageId: otherMessageId } }),
          )
          assertSchemaEquals(
            RunNotFoundError,
            settled,
            new RunNotFoundError({ where: { userMessageId } }),
          )
        }).pipe(Effect.provide(RepositoryTest)),
    )
  })

  describe('move', () => {
    it.effect.each(arrows)(
      "$name writes the target's own columns with updatedAt moved to now under the status it was read in, leaving the id and the rest as stored",
      ({ move }) =>
        Effect.gen(function* () {
          const db = yield* DatabaseClient
          const runs = yield* RunRepository
          yield* seed
          const queued = yield* runs.insert(fields)
          const runMove = move(queued)
          // A Run moved from started is stored started first, as a worker's start leaves it.
          if (runMove.from.status === 'started') {
            yield* db.update(runTable).set({ status: 'started' })
          }
          yield* TestClock.adjust('1 second')

          yield* runs.move(runMove)

          const moved = yield* runs.getOne(keyOf(queued))
          assert.deepStrictEqual(
            Struct.omit(moved, ['updatedAt']),
            Struct.omit(runMove.to, ['updatedAt']),
          )
          assert.deepStrictEqual(moved.updatedAt, DateTime.makeUnsafe(1000))
        }).pipe(Effect.provide(RepositoryTest)),
    )

    it.effect('dies once the status it was read in no longer holds, writing nothing', () =>
      Effect.gen(function* () {
        const runs = yield* RunRepository
        yield* seed
        const queued = yield* runs.insert(fields)
        yield* runs.move({ from: queued, to: failedOf(queued) })

        const exit = yield* runs
          .move({ from: queued, to: RunFactory.start(queued) })
          .pipe(Effect.exit)

        assert.isTrue(Exit.hasDies(exit))
        assert.deepStrictEqual(yield* runs.getOne(keyOf(queued)), failedOf(queued))
      }).pipe(Effect.provide(RepositoryTest)),
    )

    it.effect('to completed stores the reply and its usage, read back as the completed Run', () =>
      Effect.gen(function* () {
        const runs = yield* RunRepository
        yield* seed
        const queued = yield* runs.insert(fields)
        const started = RunFactory.start(queued)
        yield* runs.move({ from: queued, to: started })
        const completed = RunFactory.complete(started, { assistantMessageId: replyId, usage })

        yield* runs.move({ from: started, to: completed })

        const row = yield* rowOf(queued.id)
        assert.deepStrictEqual(
          row && Struct.pick(row, ['assistantMessageId', 'failure', 'status', 'usage']),
          { assistantMessageId: replyId, failure: null, status: 'completed', usage },
        )
        assert.deepStrictEqual(yield* runs.getOne(keyOf(queued)), completed)
      }).pipe(Effect.provide(RepositoryTest)),
    )
  })

  describe('count', () => {
    it.effect("counts the one user's Runs in the statuses its where lists, no other's", () =>
      Effect.gen(function* () {
        const runs = yield* RunRepository
        yield* seed
        yield* runs.insert(fields)

        const active = yield* runs.count({ status: ['queued', 'started'], userId })
        const settled = yield* runs.count({ status: ['completed', 'failed'], userId })
        const strangers = yield* runs.count({ status: ['queued', 'started'], userId: strangerId })

        assert.deepStrictEqual([active, settled, strangers], [1, 0, 0])
      }).pipe(Effect.provide(RepositoryTest)),
    )
  })
})
