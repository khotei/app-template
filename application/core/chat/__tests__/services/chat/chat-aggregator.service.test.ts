import { assert, describe, it } from '@effect/vitest'
import { Array as Arr, Cause, Effect, Exit, Option, Struct } from 'effect'

import { SchemaCodec } from '@app-template/packages/schema'
import { assertSchemaEquals, encodeRow } from '@app-template/packages/testing'

import { Chat } from '#chat/domain/chat/chat.model'
import { AskedMessage } from '#chat/domain/message/message.model'
import {
  Run,
  RunActiveError,
  RunNotRetryableError,
  RunStartedError,
} from '#chat/domain/run/run.model'
import { ChatAggregator } from '#chat/services/chat/chat-aggregator.service'
import {
  buildRunAt,
  chat,
  queuedRun,
  runUsage,
  sureReply,
  userMessageAt,
} from '#testing/chat/chat.test-fixture'
import { DbTransaction, layerChatTest } from '#testing/chat/chat.test-layer'
import {
  recordChatWrites,
  recordMessageWrites,
  recordRunWrites,
} from '#testing/chat/chat-repository.test-fake'

const withNewest = (newest: Run) => new Chat({ ...chat, run: Option.some(newest) })

const generating = buildRunAt('generating')

const doneRun = new Run({ ...queuedRun, status: 'done', usage: Option.some(runUsage) })

/** The end of `generating`: the assistant's reply, and the cut of its chat's context. */
const completion = {
  answered: sureReply,
  cut: Option.some({ compacted: 'A summary.', headMessageId: userMessageAt(3, 'x').id }),
}

/** Each Run write of `updates` as the status its guard read, then the status it writes. */
const runMoves = (updates: Effect.Success<ReturnType<typeof recordRunWrites>['updates']>) =>
  Arr.map(updates, ({ set, where }) => `${String(where.status)} → ${set.status}`)

describe('ChatAggregator', () => {
  describe('createMessage', () => {
    it.effect('while a Run is in work is RunActiveError before any write', () =>
      Effect.gen(function* () {
        const aggregates = yield* ChatAggregator

        const refused = yield* aggregates
          .createMessage(withNewest(queuedRun), 'And in Porto?')
          .pipe(Effect.flip)

        assertSchemaEquals(RunActiveError, refused, new RunActiveError({ id: queuedRun.id }))
      }).pipe(Effect.provide(layerChatTest({}))),
    )

    it.effect('returns the AskedMessage holding the Run it stored with the message', () => {
      const messages = recordMessageWrites()
      const runs = recordRunWrites()
      return Effect.gen(function* () {
        const aggregates = yield* ChatAggregator

        const asked = yield* aggregates.createMessage(chat, 'Hello')

        assert.instanceOf(asked, AskedMessage)
        assert.deepStrictEqual(
          Arr.map(yield* messages.inserts, ({ id }) => id),
          [asked.id],
        )
        assert.deepStrictEqual(yield* runs.inserts, [yield* SchemaCodec.encode(Run)(asked.run)])
        assert.strictEqual(asked.run.userMessageId, asked.id)
      }).pipe(Effect.provide(layerChatTest({ messages: messages.mock, runs: runs.mock })))
    })
  })

  describe('retry', () => {
    it.effect.each([
      { name: 'while a Run is in work', read: withNewest(queuedRun) },
      { name: "when the chat's newest Run is done", read: withNewest(doneRun) },
    ])('$name is RunNotRetryableError before any write', ({ read }) =>
      Effect.gen(function* () {
        const aggregates = yield* ChatAggregator

        const refused = yield* aggregates.retry(read).pipe(Effect.flip)

        assertSchemaEquals(RunNotRetryableError, refused, new RunNotRetryableError())
      }).pipe(Effect.provide(layerChatTest({}))),
    )
  })

  describe('start', () => {
    it.effect(
      'of a generating Run fails RunStartedError, failing the Run as its worker stopped',
      () => {
        const runs = recordRunWrites({ selectOne: encodeRow(Run)(generating) })
        return Effect.gen(function* () {
          const aggregates = yield* ChatAggregator

          const error = yield* aggregates
            .start(Struct.pick(generating, ['userMessageId', 'chatId', 'userId']))
            .pipe(Effect.flip)

          const updates = yield* runs.updates
          assert.instanceOf(error, RunStartedError)
          assert.deepStrictEqual(Struct.pick(error, ['id']), { id: generating.id })
          assert.deepStrictEqual(runMoves(updates), ['generating → failed'])
          assert.match(
            Arr.getUnsafe(updates, 0).set.failure?.cause ?? '',
            new RegExp(
              `^RunStartedError: Run ${generating.id} was started by a worker that stopped before it ended(\n|$)`,
            ),
          )
        }).pipe(Effect.provide(layerChatTest({ runs: runs.mock })))
      },
    )
  })

  describe('complete', () => {
    it.effect(
      "writes the cut, the reply and its Run's end in one transaction, opened before them all",
      () => {
        const chats = recordChatWrites({ selectOne: encodeRow(Chat)(chat) })
        const messages = recordMessageWrites()
        const runs = recordRunWrites()
        const counted: Array<Record<string, number>> = []
        const count = Effect.gen(function* () {
          const chatWrites = (yield* chats.updates).length
          const messageWrites = (yield* messages.inserts).length
          const runWrites = (yield* runs.updates).length
          counted.push({ chatWrites, messageWrites, runWrites })
        })
        return Effect.gen(function* () {
          const aggregates = yield* ChatAggregator

          yield* aggregates.complete(generating, completion)

          assert.deepStrictEqual(counted, [
            { chatWrites: 0, messageWrites: 0, runWrites: 0 }, // at the transaction's open
            { chatWrites: 1, messageWrites: 1, runWrites: 1 }, // at its close
          ])
          assert.deepStrictEqual(runMoves(yield* runs.updates), ['generating → done'])
        }).pipe(
          Effect.provide(
            layerChatTest(
              { chats: chats.mock, messages: messages.mock, runs: runs.mock },
              { transaction: DbTransaction.layerTestAround(count) },
            ),
          ),
        )
      },
    )

    it.effect(
      'of a Run settled meanwhile dies in the transaction that holds the cut and the reply',
      () => {
        const chats = recordChatWrites({ selectOne: encodeRow(Chat)(chat) })
        const messages = recordMessageWrites()
        // Counted at the transaction's open, and at its close once its writes all succeed.
        const counted: Array<Record<string, number>> = []
        const count = Effect.gen(function* () {
          const chatWrites = (yield* chats.updates).length
          const messageWrites = (yield* messages.inserts).length
          counted.push({ chatWrites, messageWrites })
        })
        return Effect.gen(function* () {
          const aggregates = yield* ChatAggregator

          const exit = yield* aggregates.complete(generating, completion).pipe(Effect.exit)

          assert.isTrue(Exit.hasDies(exit))
          assert.deepStrictEqual(counted, [{ chatWrites: 0, messageWrites: 0 }])
          assert.lengthOf(yield* chats.updates, 1)
          assert.lengthOf(yield* messages.inserts, 1)
        }).pipe(
          Effect.provide(
            layerChatTest(
              {
                chats: chats.mock,
                messages: messages.mock,
                // A rival settled the Run, so the guarded write touches no row.
                runs: { update: () => Effect.die('a rival settled the Run') },
              },
              { transaction: DbTransaction.layerTestAround(count) },
            ),
          ),
        )
      },
    )
  })

  describe('fail', () => {
    it.effect(
      'writes the Run failed with the text of its cause, under the status it was read in',
      () => {
        const runs = recordRunWrites()
        return Effect.gen(function* () {
          const aggregates = yield* ChatAggregator

          const failed = yield* aggregates.fail(
            queuedRun,
            Cause.fail(new Error('SQS is unavailable')),
          )

          assert.strictEqual(failed.status, 'failed')
          assert.include(Option.getOrThrow(failed.failure).cause, 'SQS is unavailable')
          assert.deepStrictEqual(
            Arr.map(yield* runs.updates, ({ set, where }) => ({ status: set.status, where })),
            [{ status: 'failed', where: { id: queuedRun.id, status: 'queued' } }],
          )
        }).pipe(Effect.provide(layerChatTest({ runs: runs.mock })))
      },
    )
  })
})
