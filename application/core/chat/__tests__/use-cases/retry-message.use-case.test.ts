import { assert, describe, it } from '@effect/vitest'
import { Array as Arr, DateTime, Effect, Layer, Option } from 'effect'
import { Spy, TestClock } from 'effect/testing'

import { UserLlmUsageLimiter } from '@app-template/application/usage'
import { layerMessageQueueTest, recordMessages } from '@app-template/packages/aws/queue/testing'
import { DbTransaction } from '@app-template/packages/db'
import { assertSchemaEquals, isUuidV7, ranWith } from '@app-template/packages/testing'

import { ChatNotFoundError } from '#chat/domain/chat/chat.model'
import { RunLimit } from '#chat/domain/run-limit/run-limit.model'
import { FailedRun, QueuedRun, RunNotRetryableError } from '#chat/domain/run/run.model'
import type { RunUpdateWhere } from '#chat/infra/data/run.repository'
import { MessageRetried } from '#chat/infra/queues/chat.events'
import { RetryMessageUseCase } from '#chat/use-cases/retry-message.use-case'
import {
  BudgetsPassingTest,
  limitReached,
  limitsPassing,
  UsagesRefusingTest,
} from '#testing/chat/chat-limiter.test-fake'
import { chatQueues, layerRefusingQueueTest } from '#testing/chat/chat-queue.test-fake'
import {
  recordChatReads,
  recordRunWrites,
  stubChatRead,
} from '#testing/chat/chat-repository.test-fake'
import {
  chat,
  completedRun,
  failedRun,
  overdueAt,
  owner,
  queuedRun,
  startedRun,
  withNewest,
} from '#testing/chat/chat.test-fixture'
import { layerChatTest } from '#testing/chat/chat.test-layer'
import { holdCall, idsOf, interruptWhileHeld } from '#testing/chat/chat.test-util'

/** The chat a retry is for: its newest Run failed. */
const retriableChat = withNewest(failedRun)

const retry = Effect.fnUntraced(function* () {
  const retries = yield* RetryMessageUseCase
  return yield* retries.retry({ id: chat.id, userId: owner })
})

describe('RetryMessageUseCase', () => {
  describe('retry', () => {
    it.effect(
      "after a failed Run inserts a new queued Run of its message, then sends the retry's event",
      () => {
        const chats = recordChatReads(retriableChat)
        const runs = recordRunWrites()
        const events = recordMessages(chatQueues)
        return Effect.gen(function* () {
          const retried = yield* retry()

          assert.isTrue(isUuidV7(retried.id) && retried.id !== failedRun.id)
          assert.deepStrictEqual(
            retried,
            new QueuedRun({ ...queuedRun, createdAt: DateTime.makeUnsafe(1), id: retried.id }),
          )
          assert.deepStrictEqual(yield* chats.reads, [{ id: chat.id, userId: owner }])
          assert.deepStrictEqual(yield* runs.inserts, [retried])
          assert.deepStrictEqual(yield* events.sent, [new MessageRetried(idsOf(retried))])
        }).pipe(
          Effect.provide(
            layerChatTest(
              { chats: chats.mock, runs: runs.mock },
              { ...limitsPassing, queue: events.layer },
            ),
          ),
        )
      },
    )

    it.effect(
      "when the chat's newest Run is completed is RunNotRetryableError, before a limit the user has reached and any write, sending no event",
      () => {
        const runs = recordRunWrites()
        const events = recordMessages(chatQueues)
        return Effect.gen(function* () {
          const refused = yield* retry().pipe(Effect.flip)

          assertSchemaEquals(RunNotRetryableError, refused, new RunNotRetryableError())
          assert.deepStrictEqual(
            { runs: yield* runs.inserts, sent: yield* events.sent },
            { runs: [], sent: [] },
          )
        }).pipe(
          Effect.provide(
            layerChatTest(
              { chats: stubChatRead(withNewest(completedRun)), runs: runs.mock },
              { budgets: BudgetsPassingTest, queue: events.layer, usages: UsagesRefusingTest },
            ),
          ),
        )
      },
    )

    it.effect(
      'a refused send fails the Run it stored, as stored, with its text, reading no Run, and returns the Run that write stored',
      () => {
        // Past `epoch`, when the Run is stored, so a Run answered as it was stored differs.
        const writtenAt = DateTime.makeUnsafe(1000)
        // No read of Runs: a read of the message's active Run, a later retry's, would die on it.
        const runs = recordRunWrites({ writtenAt })
        return Effect.gen(function* () {
          const sent = yield* retry()

          const [stored] = yield* runs.inserts
          assert.instanceOf(stored, QueuedRun)
          assert.instanceOf(sent, FailedRun)
          assert.include(sent.failure.cause, 'SQS is unavailable')
          const failed = new FailedRun({
            ...stored,
            failure: sent.failure,
            status: 'failed',
          })
          assert.deepStrictEqual(yield* runs.updates, [
            { run: failed, where: { status: ['queued'] } },
          ])
          assert.deepStrictEqual(sent, new FailedRun({ ...failed, updatedAt: writtenAt }))
        }).pipe(
          Effect.provide(
            layerChatTest(
              { chats: stubChatRead(retriableChat), runs: runs.mock },
              { ...limitsPassing, queue: layerRefusingQueueTest() },
            ),
          ),
        )
      },
    )

    it.effect(
      "a refused send whose Run a worker finished meanwhile dies on the write's guard, failing no later Run",
      () => {
        const unwritten = 'no run was updated'
        // The Run stored is no longer queued, so the guarded write touches no row.
        const guard = Spy.effect((_where: RunUpdateWhere | undefined) => Effect.die(unwritten))
        const runs = recordRunWrites({ guard })
        return Effect.gen(function* () {
          const defect = yield* retry().pipe(
            Effect.andThen(Effect.die('the retry succeeded')),
            Effect.catchDefect((died) => Effect.succeed(died)),
          )

          assert.strictEqual(defect, unwritten)
          assert.deepStrictEqual(yield* ranWith(guard), [{ status: ['queued'] }])
        }).pipe(
          Effect.provide(
            layerChatTest(
              {
                chats: stubChatRead(retriableChat),
                runs: runs.mock,
              },
              { ...limitsPassing, queue: layerRefusingQueueTest() },
            ),
          ),
        )
      },
    )

    it.effect('interrupted while its Run is stored still sends its event', () => {
      const held = holdCall()
      const events = recordMessages(chatQueues)
      return Effect.gen(function* () {
        yield* interruptWhileHeld(held, retry())

        assert.deepStrictEqual(
          Arr.map(yield* events.sent, ({ _tag }) => _tag),
          ['MessageRetried'],
        )
      }).pipe(
        Effect.provide(
          layerChatTest(
            {
              chats: stubChatRead(retriableChat),
              runs: recordRunWrites({ before: held.hold }).mock,
            },
            { ...limitsPassing, queue: events.layer },
          ),
        ),
      )
    })

    it.effect(
      'reads the chat, then checks the limits with the owner, then stores the new Run',
      () => {
        const record = Spy.effect((_call: string) => Effect.void)
        return Effect.gen(function* () {
          yield* retry()

          assert.deepStrictEqual(yield* ranWith(record), [
            'chat read',
            `spend of ${owner}`,
            'Run inserted',
          ])
        }).pipe(
          Effect.provide(
            layerChatTest(
              {
                chats: { getOne: () => record('chat read').pipe(Effect.as(retriableChat)) },
                runs: recordRunWrites({ before: record('Run inserted') }).mock,
              },
              {
                budgets: BudgetsPassingTest,
                queue: recordMessages(chatQueues).layer,
                usages: Layer.mock(UserLlmUsageLimiter, {
                  ensureBelowLimit: (userId) => record(`spend of ${userId}`),
                }),
              },
            ),
          ),
        )
      },
    )

    it.effect.each([{ read: queuedRun }, { read: startedRun }])(
      "of a chat whose $read.status Run is overdue fails that Run, under the status read, then stores the new one, in one transaction, then sends the retry's event",
      ({ read }) => {
        const record = Spy.effect((_call: string) => Effect.void)
        const runs = recordRunWrites({
          before: record('Run inserted'),
          guard: () => record('Run updated'),
        })
        return Effect.gen(function* () {
          yield* TestClock.setTime(DateTime.toEpochMillis(overdueAt))

          const retried = yield* retry()

          const [update] = yield* runs.updates
          assert.instanceOf(update?.run, FailedRun)
          assert.include(update.run.failure.cause, 'RunOverdueError')
          assert.deepStrictEqual(yield* runs.updates, [
            {
              run: new FailedRun({ ...failedRun, failure: update.run.failure }),
              where: { status: [read.status] },
            },
          ])
          assert.deepStrictEqual(yield* runs.inserts, [retried])
          assert.deepStrictEqual(yield* ranWith(record), [
            'transaction', // at its open
            'Run updated',
            'Run inserted',
            'transaction', // at its close
            'event sent',
          ])
        }).pipe(
          Effect.provide(
            layerChatTest(
              { chats: stubChatRead(withNewest(read)), runs: runs.mock },
              {
                ...limitsPassing,
                queue: layerMessageQueueTest(chatQueues, () => record('event sent')),
                transaction: DbTransaction.layerTestAround(record('transaction')),
              },
            ),
          ),
        )
      },
    )

    it.effect(
      'of a user past their spend fails with LlmUsageLimitReachedError, storing nothing',
      () => {
        const runs = recordRunWrites()
        return Effect.gen(function* () {
          const error = yield* retry().pipe(Effect.flip)

          assert.strictEqual(error, limitReached)
          assert.deepStrictEqual(yield* runs.inserts, [])
        }).pipe(
          Effect.provide(
            layerChatTest(
              { chats: stubChatRead(retriableChat), runs: runs.mock },
              { budgets: BudgetsPassingTest, usages: UsagesRefusingTest },
            ),
          ),
        )
      },
    )

    it.effect(
      'in a chat the user has none of fails ChatNotFoundError before any limit is checked',
      () =>
        Effect.gen(function* () {
          const error = yield* retry().pipe(Effect.flip)

          assertSchemaEquals(ChatNotFoundError, error, new ChatNotFoundError({ id: chat.id }))
        }).pipe(
          Effect.provide(
            /*
             * Every limit dies when called: usage's limiters by default, and the Runs' count, on
             * by the limit, through a repository that implements none, so only an unread limit
             * passes.
             */
            layerChatTest(
              {
                chats: { getOne: (where) => Effect.fail(new ChatNotFoundError({ id: where.id })) },
              },
              { userRunLimit: Option.some(RunLimit.make(1)) },
            ),
          ),
        ),
    )
  })
})
