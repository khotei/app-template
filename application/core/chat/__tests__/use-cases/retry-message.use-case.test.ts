import { assert, describe, it } from '@effect/vitest'
import { Array as Arr, DateTime, Effect, Fiber, Layer, Option, Ref } from 'effect'
import { TestClock } from 'effect/testing'

import { LlmUsageGlobalBudgetLimiter, UserLlmUsageLimiter } from '@app-template/application/usage'
import { LlmUsageLimitReachedError } from '@app-template/application/usage/domain'
import { recordMessages } from '@app-template/packages/aws/queue/testing'
import { assertSchemaEquals, isUuidV7 } from '@app-template/packages/testing'

import { type Chat, ChatNotFoundError } from '#chat/domain/chat/chat.model'
import { RunLimit } from '#chat/domain/run-limit/run-limit.model'
import { FailedRun, QueuedRun, type Run, RunNotRetryableError } from '#chat/domain/run/run.model'
import type { RunUpdateWhere } from '#chat/infra/data/run.repository'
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
  owner,
  queuedRun,
  withNewest,
} from '#testing/chat/chat.test-fixture'
import { layerChatTest } from '#testing/chat/chat.test-layer'
import { holdCall, interruptWhileHeld } from '#testing/chat/chat.test-util'

/** The chat a retry is for: its newest Run failed. */
const retriableChat = withNewest(failedRun)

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
      "after a failed Run inserts a new queued Run of its message, then sends the retry's event",
      () => {
        const chats = recordChatReads(retriableChat)
        const messages = recordMessageWrites()
        const runs = recordRunWrites()
        const events = recordMessages(chatQueues)
        return Effect.gen(function* () {
          const retried = yield* retry()

          assert.isTrue(isUuidV7(retried.id) && retried.id !== failedRun.id)
          assert.deepStrictEqual(retried, new QueuedRun({ ...queuedRun, id: retried.id }))
          assert.deepStrictEqual(yield* chats.reads, [{ id: chat.id, userId: owner }])
          assert.deepStrictEqual(yield* runs.inserts, [retried])
          assert.deepStrictEqual(yield* messages.inserts, [])
          assert.deepStrictEqual(yield* events.sent, [new MessageRetried(idsOf(retried))])
        }).pipe(
          Effect.provide(
            layerChatTest(
              { chats: chats.mock, messages: messages.mock, runs: runs.mock },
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
              { chats: chatsReading(retriableChat), runs: runs.mock },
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
        const guards = Ref.makeUnsafe<ReadonlyArray<RunUpdateWhere | undefined>>([])
        // The Run stored is no longer queued, so the guarded write touches no row.
        const runs = recordRunWrites({
          guard: (where) =>
            Ref.update(guards, (all) => Arr.append(all, where)).pipe(
              Effect.andThen(Effect.die(unwritten)),
            ),
        })
        return Effect.gen(function* () {
          const defect = yield* retry().pipe(
            Effect.andThen(Effect.die('the retry succeeded')),
            Effect.catchDefect((died) => Effect.succeed(died)),
          )

          assert.strictEqual(defect, unwritten)
          assert.deepStrictEqual(yield* Ref.get(guards), [{ status: ['queued'] }])
        }).pipe(
          Effect.provide(
            layerChatTest(
              {
                chats: chatsReading(retriableChat),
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
              chats: chatsReading(retriableChat),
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
                runs: recordRunWrites({ before: record('Run inserted') }).mock,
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

    it.effect('whose limits take a second to check stores the Run as created after them', () => {
      const held = holdCall()
      const runs = recordRunWrites()
      return Effect.gen(function* () {
        const retrying = yield* Effect.forkChild(retry())
        yield* held.reached
        yield* TestClock.adjust('1 second')
        yield* held.release
        yield* Fiber.join(retrying)

        assert.deepStrictEqual(
          Arr.map(yield* runs.inserts, ({ createdAt }) => createdAt),
          [DateTime.makeUnsafe(1000)],
        )
      }).pipe(
        Effect.provide(
          layerChatTest(
            { chats: chatsReading(retriableChat), runs: runs.mock },
            {
              budgets: budgetsPassing,
              queue: recordMessages(chatQueues).layer,
              usages: Layer.mock(UserLlmUsageLimiter, { ensureBelowLimit: () => held.hold }),
            },
          ),
        ),
      )
    })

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
      const runs = recordRunWrites()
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
      const runs = recordRunWrites()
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
