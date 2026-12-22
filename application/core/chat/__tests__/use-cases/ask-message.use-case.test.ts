import type { SetRequired } from 'type-fest'

import { assert, describe, it } from '@effect/vitest'
import { Array as Arr, DateTime, Effect, Layer, Option, Ref, Struct, type Types } from 'effect'

import { LlmUsageGlobalBudgetLimiter, UserLlmUsageLimiter } from '@app-template/application/usage'
import { LlmUsageLimitReachedError } from '@app-template/application/usage/domain'
import { recordMessages } from '@app-template/packages/aws/queue/testing'
import { SchemaCodec } from '@app-template/packages/schema'
import {
  assertSchemaEquals,
  encodeRow,
  epoch,
  isUuidV7,
  recordLogs,
} from '@app-template/packages/testing'

import { Chat } from '#chat/domain/chat/chat.model'
import { UserMessage } from '#chat/domain/message/message.model'
import type { RunLimit } from '#chat/domain/run-limit/run-limit.model'
import { QueuedRun, Run, RunActiveError } from '#chat/domain/run/run.model'
import { ChatInitialized, UserMessageCreated } from '#chat/infra/queues/chat.events'
import { UserRunLimit } from '#chat/infra/settings/user-run-limit'
import { AskMessageUseCase } from '#chat/use-cases/ask-message.use-case'
import { UserRunLimiter } from '#chat/use-cases/user-run-limiter'
import { chatQueues, layerRefusingQueueTest } from '#testing/chat/chat-queue.test-fake'
import {
  recordChatReads,
  recordMessageWrites,
  recordRunWrites,
} from '#testing/chat/chat-repository.test-fake'
import { chat, completedRun, owner, startedRun, withNewest } from '#testing/chat/chat.test-fixture'
import {
  type ChatLeaves,
  type ChatRepositoryMocks,
  DbTransaction,
  layerChatTest,
} from '#testing/chat/chat.test-layer'
import { holdCall, interruptWhileHeld } from '#testing/chat/chat.test-util'

/** A chat an ask has reached before. */
const answeredChat = withNewest(completedRun)

const limitReached = new LlmUsageLimitReachedError({
  renewsAt: DateTime.makeUnsafe('2026-12-16T10:00:00.000Z'),
})

/** Usage's limiter refusing every user, as at their spend's limit. */
const usagesRefusing = Layer.mock(UserLlmUsageLimiter, {
  ensureBelowLimit: () => Effect.fail(limitReached),
})

/** Usage's budget limiter passing every ask, as under the global budget. */
const budgetsPassing = Layer.mock(LlmUsageGlobalBudgetLimiter, {
  ensureBelowBudget: () => Effect.void,
})

/** The chats' repository reading `read` for the chat the ask names. */
const chatsReading = (read: Chat) => ({ selectOne: encodeRow(Chat)(read) })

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
  AskMessageUseCase.layerWithLimitsNoDeps.pipe(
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

const ask = Effect.fnUntraced(function* (text: string) {
  const asks = yield* AskMessageUseCase
  return yield* asks.ask({ chatId: chat.id, userId: owner }, text)
})

describe('AskMessageUseCase', () => {
  describe('ask', () => {
    it.live(
      "reads the chat and inserts the user message and its queued Run in one transaction, writing no chat, then sends the message's event, returning the message with its Run",
      () => {
        const chats = recordChatReads(answeredChat)
        const messages = recordMessageWrites()
        const runs = recordRunWrites()
        const events = recordMessages(chatQueues)
        // Counted at the transaction's open, and at its close once its writes all succeed.
        const counted = Ref.makeUnsafe<ReadonlyArray<Record<string, number>>>([])
        const count = Effect.gen(function* () {
          const chatReads = Arr.length(yield* chats.reads)
          const messageWrites = Arr.length(yield* messages.inserts)
          const runWrites = Arr.length(yield* runs.inserts)
          yield* Ref.update(counted, (all) =>
            Arr.append(all, { chatReads, messageWrites, runWrites }),
          )
        })
        return Effect.gen(function* () {
          const asked = yield* ask('Plan a weekend in Lisbon')

          const run = asked.run
          const sentAt = asked.createdAt
          assert.isTrue(DateTime.isGreaterThan(sentAt, epoch))
          assert.isTrue(DateTime.isGreaterThanOrEqualTo(run.createdAt, sentAt))
          assert.isTrue(isUuidV7(asked.id) && isUuidV7(run.id))
          assert.deepStrictEqual(
            asked,
            new UserMessage({
              author: 'user',
              chatId: chat.id,
              createdAt: sentAt,
              id: asked.id,
              run: new QueuedRun({
                ...Struct.pick(run, ['createdAt', 'id', 'updatedAt']),
                chatId: chat.id,
                status: 'queued',
                userId: owner,
                userMessageId: asked.id,
              }),
              text: 'Plan a weekend in Lisbon',
              userId: owner,
            }),
          )
          assert.deepStrictEqual(yield* Ref.get(counted), [
            { chatReads: 0, messageWrites: 0, runWrites: 0 },
            { chatReads: 1, messageWrites: 1, runWrites: 1 },
          ])
          assert.deepStrictEqual(yield* messages.inserts, [
            {
              author: 'user',
              chatId: chat.id,
              createdAt: DateTime.toDateUtc(sentAt),
              id: asked.id,
              text: 'Plan a weekend in Lisbon',
              userId: owner,
            },
          ])
          assert.deepStrictEqual(yield* runs.inserts, [yield* SchemaCodec.encode(Run)(run)])
          assert.deepStrictEqual(
            Arr.map(yield* runs.inserts, (row) =>
              Struct.pick(row, ['assistantMessageId', 'failure', 'usage']),
            ),
            [{ assistantMessageId: null, failure: null, usage: null }],
          )
          assert.deepStrictEqual(yield* events.sent, [new UserMessageCreated(idsOf(run))])
        }).pipe(
          Effect.provide(
            layerChatTest(
              { chats: chats.mock, messages: messages.mock, runs: runs.mock },
              { queue: events.layer, transaction: DbTransaction.layerTestAround(count) },
            ),
          ),
        )
      },
    )

    it.effect(
      "refused by its chat's Run in work is RunActiveError, inserting nothing and sending no event",
      () => {
        const messages = recordMessageWrites()
        const runs = recordRunWrites()
        const events = recordMessages(chatQueues)
        return Effect.gen(function* () {
          const refused = yield* ask('And in Porto?').pipe(Effect.flip)

          assertSchemaEquals(RunActiveError, refused, new RunActiveError({ id: startedRun.id }))
          assert.deepStrictEqual(
            {
              messages: yield* messages.inserts,
              runs: yield* runs.inserts,
              sent: yield* events.sent,
            },
            { messages: [], runs: [], sent: [] },
          )
        }).pipe(
          Effect.provide(
            layerChatTest(
              {
                chats: chatsReading(withNewest(startedRun)),
                messages: messages.mock,
                runs: runs.mock,
              },
              { queue: events.layer },
            ),
          ),
        )
      },
    )

    it.effect("fails the Run on SQS's refusal, and returns the message with the failed Run", () => {
      const runs = recordRunWrites()
      return Effect.gen(function* () {
        const asked = yield* ask('And in Porto?')

        assert.strictEqual(asked.run.status, 'failed')
        assert.deepStrictEqual(
          Arr.map(yield* runs.updates, ({ set }) => set.status),
          ['failed'],
        )
      }).pipe(
        Effect.provide(
          layerChatTest(
            {
              chats: chatsReading(answeredChat),
              messages: { insert: () => Effect.void },
              runs: runs.mock,
            },
            { queue: layerRefusingQueueTest() },
          ),
        ),
      )
    })

    it.effect('interrupted while SQS refuses its event still fails the Run', () => {
      const held = holdCall()
      const runs = recordRunWrites()
      return Effect.gen(function* () {
        yield* interruptWhileHeld(held, ask('And in Porto?'))

        assert.deepStrictEqual(
          Arr.map(yield* runs.updates, ({ set }) => set.status),
          ['failed'],
        )
      }).pipe(
        Effect.provide(
          layerChatTest(
            {
              chats: chatsReading(answeredChat),
              messages: { insert: () => Effect.void },
              runs: runs.mock,
            },
            { queue: layerRefusingQueueTest(held.hold) },
          ),
        ),
      )
    })

    it.effect('interrupted while its Run is stored still sends its event', () => {
      const held = holdCall()
      const events = recordMessages(chatQueues)
      return Effect.gen(function* () {
        yield* interruptWhileHeld(held, ask('Plan a weekend in Lisbon'))

        assert.deepStrictEqual(
          Arr.map(yield* events.sent, ({ _tag }) => _tag),
          ['UserMessageCreated'],
        )
      }).pipe(
        Effect.provide(
          layerChatTest(
            {
              chats: chatsReading(answeredChat),
              messages: { insert: () => Effect.void },
              runs: { insert: () => held.hold },
            },
            { queue: events.layer },
          ),
        ),
      )
    })

    it.effect(
      "a new chat's ask sends its user message's event, then its chat's initialization, returning the message with its queued Run",
      () => {
        const events = recordMessages(chatQueues)
        return Effect.gen(function* () {
          const asked = yield* ask('Plan a weekend in Lisbon')

          assert.strictEqual(asked.run.status, 'queued')
          assert.deepStrictEqual(yield* events.sent, [
            new UserMessageCreated(idsOf(asked.run)),
            new ChatInitialized(idsOf(asked.run)),
          ])
        }).pipe(
          Effect.provide(
            layerChatTest(
              {
                chats: chatsReading(chat),
                messages: { insert: () => Effect.void },
                runs: { insert: () => Effect.void },
              },
              { queue: events.layer },
            ),
          ),
        )
      },
    )

    it.effect(
      "a new chat's ask whose user message's send SQS refuses still tries its chat's event, and returns the message",
      () => {
        let tried = 0
        const refusing = layerRefusingQueueTest(
          Effect.sync(() => {
            tried += 1
          }),
        )
        return Effect.gen(function* () {
          const asked = yield* ask('Plan a weekend in Lisbon')

          assert.deepStrictEqual([tried, asked.text], [2, 'Plan a weekend in Lisbon'])
        }).pipe(
          Effect.provide(
            layerChatTest(
              {
                chats: chatsReading(chat),
                messages: { insert: () => Effect.void },
                runs: { insert: () => Effect.void, update: () => Effect.void },
              },
              { queue: refusing },
            ),
          ),
        )
      },
    )

    it.effect(
      "a new chat's ask interrupted while its Run is stored still sends both its events",
      () => {
        const held = holdCall()
        const events = recordMessages(chatQueues)
        return Effect.gen(function* () {
          yield* interruptWhileHeld(held, ask('Plan a weekend in Lisbon'))

          assert.deepStrictEqual(
            Arr.map(yield* events.sent, ({ _tag }) => _tag),
            ['UserMessageCreated', 'ChatInitialized'],
          )
        }).pipe(
          Effect.provide(
            layerChatTest(
              {
                chats: chatsReading(chat),
                messages: { insert: () => Effect.void },
                runs: { insert: () => held.hold },
              },
              { queue: events.layer },
            ),
          ),
        )
      },
    )

    it.effect("a new chat's ask whose initialization SQS refuses logs it skipped at Info", () => {
      const { logs, layer: logger } = recordLogs()
      return Effect.gen(function* () {
        yield* ask('Plan a weekend in Lisbon')

        assert.deepInclude(
          Arr.map(logs, (line) => Struct.pick(line, ['level', 'message'])),
          { level: 'Info', message: 'chat initialization skipped' },
        )
      }).pipe(
        Effect.provide([
          layerChatTest(
            {
              chats: chatsReading(chat),
              messages: { insert: () => Effect.void },
              runs: { insert: () => Effect.void, update: () => Effect.void },
            },
            { queue: layerRefusingQueueTest() },
          ),
          logger,
        ]),
      )
    })
  })

  describe('layerWithLimits', () => {
    it.effect(
      "checks the limits with the owner, then stores the user's message and its Run",
      () => {
        const calls = Ref.makeUnsafe<ReadonlyArray<string>>([])
        const record = (call: string) => Ref.update(calls, (all) => Arr.append(all, call))
        return Effect.gen(function* () {
          yield* ask('Hello')

          assert.deepStrictEqual(yield* Ref.get(calls), [
            `spend of ${owner}`,
            'message inserted',
            'Run inserted',
          ])
        }).pipe(
          Effect.provide(
            layerWithLimitsTest(
              {
                chats: chatsReading(answeredChat),
                messages: { insert: () => record('message inserted') },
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
      },
    )

    it.effect(
      'of a user past their spend fails with LlmUsageLimitReachedError, storing nothing',
      () => {
        const messages = recordMessageWrites()
        const runs = recordRunWrites()
        return Effect.gen(function* () {
          const error = yield* ask('Hello').pipe(Effect.flip)

          assert.strictEqual(error, limitReached)
          assert.deepStrictEqual(
            { messages: yield* messages.inserts, runs: yield* runs.inserts },
            { messages: [], runs: [] },
          )
        }).pipe(
          Effect.provide(
            layerWithLimitsTest(
              { messages: messages.mock, runs: runs.mock },
              { budgets: budgetsPassing, usages: usagesRefusing, userRunLimit: Option.none() },
            ),
          ),
        )
      },
    )
  })
})
