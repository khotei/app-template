import { assert, describe, it } from '@effect/vitest'
import { Array as Arr, DateTime, Effect, Layer, Option, Ref } from 'effect'

import { LlmUsageGlobalBudgetLimiter, UserLlmUsageLimiter } from '@app-template/application/usage'
import { LlmUsageLimitReachedError } from '@app-template/application/usage/domain'
import { recordMessages } from '@app-template/packages/aws/queue/testing'
import { assertSchemaEquals, epoch } from '@app-template/packages/testing'

import { type Chat, ChatNotFoundError } from '#chat/domain/chat/chat.model'
import { RunLimit } from '#chat/domain/run-limit/run-limit.model'
import { FailedRun, QueuedRun, type Run, RunNotRetryableError } from '#chat/domain/run/run.model'
import { RunId } from '#chat/domain/run/run.util'
import { MessageRetried } from '#chat/infra/queues/chat.events'
import { RetryMessageUseCase } from '#chat/use-cases/retry-message.use-case'
import { chatQueues, layerRefusingQueueTest } from '#testing/chat/chat-queue.test-fake'
import {
  recordChatReads,
  recordMessageWrites,
  recordRunWrites,
} from '#testing/chat/chat-repository.test-fake'
import {
  chat,
  completedRun,
  failedRun,
  messageId,
  owner,
  queuedRun,
  withNewest,
} from '#testing/chat/chat.test-fixture'
import { DbTransaction, layerChatTest } from '#testing/chat/chat.test-layer'
import { holdCall, interruptWhileHeld } from '#testing/chat/chat.test-util'

/** The chat a retry is for: its newest Run failed. */
const retriableChat = withNewest(failedRun)

/** The Run a retry of `retriableChat` stores, queued for `failedRun`'s message. */
const retriedRun = new QueuedRun({
  ...queuedRun,
  id: RunId.make('0192d4e0-7b3a-7c00-8000-000000000033'),
})

const limitReached = new LlmUsageLimitReachedError({
  renewsAt: DateTime.makeUnsafe('2026-12-16T10:00:00.000Z'),
})

/** Usage's limiter refusing every user, as at their spend's limit. */
const usagesRefusing = Layer.mock(UserLlmUsageLimiter, {
  ensureBelowLimit: () => Effect.fail(limitReached),
})

/** Usage's budget limiter passing every retry, as under the global budget. */
const budgetsPassing = Layer.mock(LlmUsageGlobalBudgetLimiter, {
  ensureBelowBudget: () => Effect.void,
})

/** Usage's two limiters passing every retry, for a case past the limits; the Runs' count is off. */
const limitsPassing = {
  budgets: budgetsPassing,
  usages: Layer.mock(UserLlmUsageLimiter, { ensureBelowLimit: () => Effect.void }),
}

/** The chats' repository reading `read` for the chat the retry names. */
const chatsReading = (read: Chat) => ({
  getOne: () => Effect.succeed(read),
})

/** The fields of each event that names the Run's user message. */
const idsOf = (run: Run) => ({
  chatId: run.chatId,
  messageId: run.userMessageId,
  userId: run.userId,
})

const retry = Effect.fnUntraced(function* () {
  const retries = yield* RetryMessageUseCase
  return yield* retries.retry({ id: chat.id, userId: owner })
})

describe('RetryMessageUseCase', () => {
  describe('retry', () => {
    it.effect(
      "after a failed Run reads the chat, then inserts a new queued Run of its message in one transaction, then sends the retry's event",
      () => {
        const chats = recordChatReads(retriableChat)
        const messages = recordMessageWrites()
        const runs = recordRunWrites({ inserted: retriedRun })
        const events = recordMessages(chatQueues)
        // Counted at the transaction's open, and at its close once its write succeeds.
        const counted = Ref.makeUnsafe<ReadonlyArray<Record<string, number>>>([])
        const count = Effect.gen(function* () {
          const chatReads = Arr.length(yield* chats.reads)
          const runWrites = Arr.length(yield* runs.inserts)
          yield* Ref.update(counted, (all) => Arr.append(all, { chatReads, runWrites }))
        })
        return Effect.gen(function* () {
          const retried = yield* retry()

          assert.deepStrictEqual(retried, retriedRun)
          assert.deepStrictEqual(yield* Ref.get(counted), [
            { chatReads: 1, runWrites: 0 },
            { chatReads: 1, runWrites: 1 },
          ])
          assert.deepStrictEqual(yield* runs.inserts, [
            { chatId: chat.id, status: 'queued', userId: owner, userMessageId: messageId },
          ])
          assert.deepStrictEqual(yield* messages.inserts, [])
          assert.deepStrictEqual(yield* events.sent, [new MessageRetried(idsOf(retriedRun))])
        }).pipe(
          Effect.provide(
            layerChatTest(
              { chats: chats.mock, messages: messages.mock, runs: runs.mock },
              {
                ...limitsPassing,
                queue: events.layer,
                transaction: DbTransaction.layerTestAround(count),
              },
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
              { chats: chatsReading(withNewest(completedRun)), runs: runs.mock },
              { budgets: budgetsPassing, queue: events.layer, usages: usagesRefusing },
            ),
          ),
        )
      },
    )

    it.effect(
      'a refused send fails the Run it stored, as stored, with its text, reading no Run, and returns the Run that write stored',
      () => {
        // No read of Runs: a read of the message's active Run, a later retry's, would die on it.
        const stored = new QueuedRun({ ...retriedRun, updatedAt: DateTime.makeUnsafe(-1000) })
        const runs = recordRunWrites({ inserted: stored })
        return Effect.gen(function* () {
          const sent = yield* retry()

          const updates = yield* runs.updates
          assert.instanceOf(sent, FailedRun)
          assert.include(sent.failure.cause, 'SQS is unavailable')
          const failed = { ...stored, failure: sent.failure, status: 'failed' } as const
          assert.deepStrictEqual(updates, [
            { set: new FailedRun(failed), where: { id: stored.id, status: ['queued'] } },
          ])
          assert.deepStrictEqual(sent, new FailedRun({ ...failed, updatedAt: epoch }))
        }).pipe(
          Effect.provide(
            layerChatTest(
              { chats: chatsReading(retriableChat), runs: runs.mock },
              { ...limitsPassing, queue: layerRefusingQueueTest() },
            ),
          ),
        )
      },
    )

    it.effect(
      "a refused send whose Run a worker settled meanwhile dies on the write's guard, failing no later Run",
      () => {
        const runs = recordRunWrites()
        const unwritten = 'no run was updated'
        return Effect.gen(function* () {
          const defect = yield* retry().pipe(
            Effect.andThen(Effect.die('the retry succeeded')),
            Effect.catchDefect((died) => Effect.succeed(died)),
          )

          assert.strictEqual(defect, unwritten)
          assert.deepStrictEqual(
            Arr.map(yield* runs.updates, ({ where }) => where.status),
            [['queued']],
          )
        }).pipe(
          Effect.provide(
            layerChatTest(
              {
                chats: chatsReading(retriableChat),
                runs: {
                  ...runs.mock,
                  // The Run stored is no longer queued, so the guarded write touches no row.
                  update: (set, where) =>
                    runs.mock.update(set, where).pipe(Effect.andThen(Effect.die(unwritten))),
                },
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
              chats: chatsReading(retriableChat),
              runs: { insert: () => held.hold.pipe(Effect.as(queuedRun)) },
            },
            { ...limitsPassing, queue: events.layer },
          ),
        ),
      )
    })

    it.effect(
      'reads the chat, then checks the limits with the owner, then stores the new Run',
      () => {
        const calls = Ref.makeUnsafe<ReadonlyArray<string>>([])
        const record = (call: string) => Ref.update(calls, (all) => Arr.append(all, call))
        return Effect.gen(function* () {
          yield* retry()

          assert.deepStrictEqual(yield* Ref.get(calls), [
            'chat read',
            `spend of ${owner}`,
            'Run inserted',
          ])
        }).pipe(
          Effect.provide(
            layerChatTest(
              {
                chats: { getOne: () => record('chat read').pipe(Effect.as(retriableChat)) },
                runs: {
                  insert: () => record('Run inserted').pipe(Effect.as(queuedRun)),
                },
              },
              {
                budgets: budgetsPassing,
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
              { chats: chatsReading(retriableChat), runs: runs.mock },
              { budgets: budgetsPassing, usages: usagesRefusing },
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

    it.effect('interrupted while its chat is read stores nothing and sends no event', () => {
      const held = holdCall()
      const runs = recordRunWrites({ inserted: retriedRun })
      const events = recordMessages(chatQueues)
      return Effect.gen(function* () {
        yield* interruptWhileHeld(held, retry())

        assert.deepStrictEqual(
          { runs: yield* runs.inserts, sent: yield* events.sent },
          { runs: [], sent: [] },
        )
      }).pipe(
        Effect.provide(
          layerChatTest(
            {
              chats: { getOne: () => held.hold.pipe(Effect.as(retriableChat)) },
              runs: runs.mock,
            },
            { ...limitsPassing, queue: events.layer },
          ),
        ),
      )
    })

    it.effect('interrupted while a limit is checked stores nothing and sends no event', () => {
      const held = holdCall()
      const runs = recordRunWrites({ inserted: retriedRun })
      const events = recordMessages(chatQueues)
      return Effect.gen(function* () {
        yield* interruptWhileHeld(held, retry())

        assert.deepStrictEqual(
          { runs: yield* runs.inserts, sent: yield* events.sent },
          { runs: [], sent: [] },
        )
      }).pipe(
        Effect.provide(
          layerChatTest(
            { chats: chatsReading(retriableChat), runs: runs.mock },
            {
              budgets: budgetsPassing,
              queue: events.layer,
              usages: Layer.mock(UserLlmUsageLimiter, { ensureBelowLimit: () => held.hold }),
            },
          ),
        ),
      )
    })
  })
})
