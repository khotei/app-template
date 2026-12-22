import type { SetRequired } from 'type-fest'

import { assert, describe, it } from '@effect/vitest'
import { Array as Arr, DateTime, Effect, Layer, Option, Ref, Struct, type Types } from 'effect'

import { LlmUsageGlobalBudgetLimiter, UserLlmUsageLimiter } from '@app-template/application/usage'
import { LlmUsageLimitReachedError } from '@app-template/application/usage/domain'
import { recordMessages } from '@app-template/packages/aws/queue/testing'
import { SchemaCodec } from '@app-template/packages/schema'
import { assertSchemaEquals, encodeRow, isUuidV7 } from '@app-template/packages/testing'

import { Chat } from '#chat/domain/chat/chat.model'
import type { RunLimit } from '#chat/domain/run-limit/run-limit.model'
import { QueuedRun, Run, RunNotRetryableError } from '#chat/domain/run/run.model'
import { MessageRetried } from '#chat/infra/queues/chat.events'
import { RetryMessageUseCase } from '#chat/use-cases/retry-message.use-case'
import { UserRunLimit } from '#chat/use-cases/user-run-limit'
import { UserRunLimiter } from '#chat/use-cases/user-run-limiter'
import { chatQueues, layerRefusingQueueTest } from '#testing/chat/chat-queue.test-fake'
import { recordMessageWrites, recordRunWrites } from '#testing/chat/chat-repository.test-fake'
import {
  chat,
  completedRun,
  failedRun,
  messageId,
  owner,
  queuedRun,
  withNewest,
} from '#testing/chat/chat.test-fixture'
import {
  type ChatLeaves,
  type ChatRepositoryMocks,
  layerChatTest,
} from '#testing/chat/chat.test-layer'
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

/** The chats' repository reading `read` for the chat the retry names. */
const chatsReading = (read: Chat) => ({ selectOne: encodeRow(Chat)(read) })

/** The chat a retry refuses, by what its newest Run says. */
const unretriableChats = [
  { name: 'while a Run is in work', read: withNewest(queuedRun) },
  { name: "when the chat's newest Run is completed", read: withNewest(completedRun) },
]

/** The use case through its wrap of the limits, over the case's doubles and its limits. */
const layerWithLimitsTest = (
  mocks: ChatRepositoryMocks,
  {
    userRunLimit,
    ...leaves
  }: Types.Simplify<
    SetRequired<ChatLeaves, 'budgets' | 'usages'> & {
      readonly userRunLimit: Option.Option<RunLimit>
    }
  >,
) =>
  RetryMessageUseCase.layerWithLimitsNoDeps.pipe(
    Layer.provide(UserRunLimiter.layerNoDeps),
    Layer.provide(layerChatTest(mocks, leaves)),
    Layer.provide(Layer.succeed(UserRunLimit, userRunLimit)),
  )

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
    it.effect.fails(
      "after a failed Run inserts a new queued Run of its message, then sends the retry's event",
      () => {
        const messages = recordMessageWrites()
        const runs = recordRunWrites()
        const events = recordMessages(chatQueues)
        return Effect.gen(function* () {
          const retried = yield* retry()

          assert.isTrue(isUuidV7(retried.id))
          assert.deepStrictEqual(
            retried,
            new QueuedRun({
              ...Struct.pick(retried, ['createdAt', 'id', 'updatedAt']),
              chatId: chat.id,
              status: 'queued',
              userId: owner,
              userMessageId: messageId,
            }),
          )
          assert.deepStrictEqual(yield* runs.inserts, [yield* SchemaCodec.encode(Run)(retried)])
          assert.deepStrictEqual(yield* messages.inserts, [])
          assert.deepStrictEqual(yield* events.sent, [new MessageRetried(idsOf(retried))])
        }).pipe(
          Effect.provide(
            layerChatTest(
              { chats: chatsReading(retriableChat), messages: messages.mock, runs: runs.mock },
              { queue: events.layer },
            ),
          ),
        )
      },
    )

    it.effect.each(unretriableChats)(
      '$name is RunNotRetryableError before any write, sending no event',
      ({ read }) => {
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
            layerChatTest({ chats: chatsReading(read), runs: runs.mock }, { queue: events.layer }),
          ),
        )
      },
      { fails: true },
    )

    it.effect.fails('a refused send fails the Run it stored, by its id, reading no Run', () => {
      // No `selectOne` of Runs: a read of the message's active Run, a later retry's, would die on it.
      const runs = recordRunWrites()
      return Effect.gen(function* () {
        const sent = yield* retry()

        assert.deepStrictEqual(
          Arr.map(yield* runs.updates, ({ set, where }) => ({ status: set.status, where })),
          [{ status: 'failed', where: { id: sent.id, status: 'queued' } }],
        )
        assert.deepStrictEqual(
          { status: sent.status, stored: Arr.map(yield* runs.inserts, ({ id }) => id) },
          { status: 'failed', stored: [sent.id] },
        )
      }).pipe(
        Effect.provide(
          layerChatTest(
            { chats: chatsReading(retriableChat), runs: runs.mock },
            { queue: layerRefusingQueueTest() },
          ),
        ),
      )
    })

    it.effect.fails(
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
            ['queued'],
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
              { queue: layerRefusingQueueTest() },
            ),
          ),
        )
      },
    )

    it.effect.fails('interrupted while its Run is stored still sends its event', () => {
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
            { chats: chatsReading(retriableChat), runs: { insert: () => held.hold } },
            { queue: events.layer },
          ),
        ),
      )
    })
  })

  describe('layerWithLimits', () => {
    it.effect.fails('checks the limits with the owner, then stores the new Run', () => {
      const calls = Ref.makeUnsafe<ReadonlyArray<string>>([])
      const record = (call: string) => Ref.update(calls, (all) => Arr.append(all, call))
      return Effect.gen(function* () {
        yield* retry()

        assert.deepStrictEqual(yield* Ref.get(calls), [`spend of ${owner}`, 'Run inserted'])
      }).pipe(
        Effect.provide(
          layerWithLimitsTest(
            {
              chats: chatsReading(retriableChat),
              runs: { insert: () => record('Run inserted') },
            },
            {
              budgets: budgetsPassing,
              queue: recordMessages(chatQueues).layer,
              usages: Layer.mock(UserLlmUsageLimiter, {
                ensureBelowLimit: (userId) => record(`spend of ${userId}`),
              }),
              userRunLimit: Option.none(),
            },
          ),
        ),
      )
    })

    it.effect.fails(
      'of a user past their spend fails with LlmUsageLimitReachedError, storing nothing',
      () => {
        const runs = recordRunWrites()
        return Effect.gen(function* () {
          const error = yield* retry().pipe(Effect.flip)

          assert.strictEqual(error, limitReached)
          assert.deepStrictEqual(yield* runs.inserts, [])
        }).pipe(
          Effect.provide(
            layerWithLimitsTest(
              { runs: runs.mock },
              { budgets: budgetsPassing, usages: usagesRefusing, userRunLimit: Option.none() },
            ),
          ),
        )
      },
    )
  })
})
