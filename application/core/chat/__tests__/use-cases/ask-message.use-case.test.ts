import { assert, describe, it } from '@effect/vitest'
import { Array as Arr, DateTime, Effect, Fiber, Layer, Option, Ref, Struct } from 'effect'
import { TestClock } from 'effect/testing'

import { LlmUsageGlobalBudgetLimiter, UserLlmUsageLimiter } from '@app-template/application/usage'
import { LlmUsageLimitReachedError } from '@app-template/application/usage/domain'
import { recordMessages } from '@app-template/packages/aws/queue/testing'
import { assertSchemaEquals, isUuidV7, recordLogs } from '@app-template/packages/testing'

import { type Chat, ChatNotFoundError } from '#chat/domain/chat/chat.model'
import { AskedMessage, UserMessage } from '#chat/domain/message/message.model'
import { RunLimit } from '#chat/domain/run-limit/run-limit.model'
import { FailedRun, QueuedRun, type Run, RunActiveError } from '#chat/domain/run/run.model'
import type { RunUpdateWhere } from '#chat/infra/data/run.repository'
import { ChatInitialized, UserMessageCreated } from '#chat/infra/queues/chat.events'
import { AskMessageUseCase } from '#chat/use-cases/ask-message.use-case'
import { chatQueues, layerRefusingQueueTest } from '#testing/chat/chat-queue.test-fake'
import {
  recordChatReads,
  recordMessageWrites,
  recordRunWrites,
} from '#testing/chat/chat-repository.test-fake'
import {
  chat,
  completedRun,
  firstMessage,
  owner,
  queuedRun,
  startedRun,
  withNewest,
} from '#testing/chat/chat.test-fixture'
import { DbTransaction, layerChatTest } from '#testing/chat/chat.test-layer'
import { holdCall, interruptWhileHeld, runMoves } from '#testing/chat/chat.test-util'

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

/** Usage's two limiters passing every ask, for a case past the limits; the Runs' count is off. */
const limitsPassing = {
  budgets: budgetsPassing,
  usages: Layer.mock(UserLlmUsageLimiter, { ensureBelowLimit: () => Effect.void }),
}

/** The chats' repository reading `read` for the chat the ask names. */
const chatsReading = (read: Chat) => ({
  getOne: () => Effect.succeed(read),
})

/** The fields of each event that names the Run's user message. */
const idsOf = (run: Run) => ({
  chatId: run.chatId,
  messageId: run.userMessageId,
  userId: run.userId,
})

const ask = Effect.fnUntraced(function* (text: string) {
  const asks = yield* AskMessageUseCase
  return yield* asks.ask({ id: chat.id, userId: owner }, text)
})

describe('AskMessageUseCase', () => {
  describe('ask', () => {
    it.effect(
      "reads the chat, then inserts the user's message, a new id on it, and the Run queued for it in one transaction, writing no chat, then sends the message's event, returning the message with its Run",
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

          const { id, run } = asked
          assert.instanceOf(run, QueuedRun)
          assert.isTrue(isUuidV7(id) && isUuidV7(run.id))
          assert.deepStrictEqual(
            asked,
            new UserMessage({
              ...firstMessage,
              id,
              run: new QueuedRun({ ...queuedRun, id: run.id, userMessageId: id }),
            }),
          )
          assert.deepStrictEqual(yield* Ref.get(counted), [
            { chatReads: 1, messageWrites: 0, runWrites: 0 },
            { chatReads: 1, messageWrites: 1, runWrites: 1 },
          ])
          assert.deepStrictEqual(yield* chats.reads, [{ id: chat.id, userId: owner }])
          assert.deepStrictEqual(yield* runs.inserts, [run])
          assert.deepStrictEqual(yield* messages.inserts, [new AskedMessage({ ...asked, run })])
          assert.deepStrictEqual(yield* events.sent, [new UserMessageCreated(idsOf(run))])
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
      "refused by its chat's Run in work is RunActiveError, before a limit the user has reached, inserting nothing and sending no event",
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
              { budgets: budgetsPassing, queue: events.layer, usages: usagesRefusing },
            ),
          ),
        )
      },
    )

    it.effect(
      "fails the Run as stored on SQS's refusal, with its text, under the status it was stored in, and returns the message with the Run that write stored",
      () => {
        // Past `epoch`, when the Run is stored, so a Run answered as it was stored differs.
        const writtenAt = DateTime.makeUnsafe(1000)
        const runs = recordRunWrites({ writtenAt })
        return Effect.gen(function* () {
          const asked = yield* ask('And in Porto?')

          const [stored] = yield* runs.inserts
          assert.instanceOf(stored, QueuedRun)
          assert.instanceOf(asked.run, FailedRun)
          assert.include(asked.run.failure.cause, 'SQS is unavailable')
          const failed = new FailedRun({
            ...stored,
            failure: asked.run.failure,
            status: 'failed',
          })
          assert.deepStrictEqual(yield* runs.updates, [
            { run: failed, where: { status: ['queued'] } },
          ])
          assert.deepStrictEqual(asked.run, new FailedRun({ ...failed, updatedAt: writtenAt }))
        }).pipe(
          Effect.provide(
            layerChatTest(
              {
                chats: chatsReading(answeredChat),
                messages: recordMessageWrites().mock,
                runs: runs.mock,
              },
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
          const defect = yield* ask('And in Porto?').pipe(
            Effect.andThen(Effect.die('the ask succeeded')),
            Effect.catchDefect((died) => Effect.succeed(died)),
          )

          assert.strictEqual(defect, unwritten)
          assert.deepStrictEqual(yield* Ref.get(guards), [{ status: ['queued'] }])
        }).pipe(
          Effect.provide(
            layerChatTest(
              {
                chats: chatsReading(answeredChat),
                messages: recordMessageWrites().mock,
                runs: runs.mock,
              },
              { ...limitsPassing, queue: layerRefusingQueueTest() },
            ),
          ),
        )
      },
    )

    it.effect('interrupted while SQS refuses its event still fails the Run', () => {
      const held = holdCall()
      const runs = recordRunWrites()
      return Effect.gen(function* () {
        yield* interruptWhileHeld(held, ask('And in Porto?'))

        assert.deepStrictEqual(runMoves(yield* runs.updates), ['queued → failed'])
      }).pipe(
        Effect.provide(
          layerChatTest(
            {
              chats: chatsReading(answeredChat),
              messages: recordMessageWrites().mock,
              runs: runs.mock,
            },
            { ...limitsPassing, queue: layerRefusingQueueTest(held.hold) },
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
              messages: recordMessageWrites().mock,
              runs: recordRunWrites({ before: held.hold }).mock,
            },
            { ...limitsPassing, queue: events.layer },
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
                messages: recordMessageWrites().mock,
                runs: recordRunWrites().mock,
              },
              { ...limitsPassing, queue: events.layer },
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
                messages: recordMessageWrites().mock,
                runs: recordRunWrites().mock,
              },
              { ...limitsPassing, queue: refusing },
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
                messages: recordMessageWrites().mock,
                runs: recordRunWrites({ before: held.hold }).mock,
              },
              { ...limitsPassing, queue: events.layer },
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
              messages: recordMessageWrites().mock,
              runs: recordRunWrites().mock,
            },
            { ...limitsPassing, queue: layerRefusingQueueTest() },
          ),
          logger,
        ]),
      )
    })

    it.effect(
      "reads the chat, then checks the limits with the owner, then stores the user's message and its Run",
      () => {
        const calls = Ref.makeUnsafe<ReadonlyArray<string>>([])
        const record = (call: string) => Ref.update(calls, (all) => Arr.append(all, call))
        return Effect.gen(function* () {
          yield* ask('Hello')

          assert.deepStrictEqual(yield* Ref.get(calls), [
            'chat read',
            `spend of ${owner}`,
            'message inserted',
            'Run inserted',
          ])
        }).pipe(
          Effect.provide(
            layerChatTest(
              {
                chats: { getOne: () => record('chat read').pipe(Effect.as(answeredChat)) },
                messages: recordMessageWrites({}, { before: record('message inserted') }).mock,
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

    it.effect(
      'whose limits take a second to check stores the message and its Run as created after them',
      () => {
        const held = holdCall()
        const messages = recordMessageWrites()
        const runs = recordRunWrites()
        return Effect.gen(function* () {
          const asking = yield* Effect.forkChild(ask('Hello'))
          yield* held.reached
          yield* TestClock.adjust('1 second')
          yield* held.release
          yield* Fiber.join(asking)

          const checkedAt = DateTime.makeUnsafe(1000)
          assert.deepStrictEqual(
            {
              messages: Arr.map(yield* messages.inserts, ({ createdAt }) => createdAt),
              runs: Arr.map(yield* runs.inserts, ({ createdAt }) => createdAt),
            },
            { messages: [checkedAt], runs: [checkedAt] },
          )
        }).pipe(
          Effect.provide(
            layerChatTest(
              { chats: chatsReading(answeredChat), messages: messages.mock, runs: runs.mock },
              {
                budgets: budgetsPassing,
                queue: recordMessages(chatQueues).layer,
                usages: Layer.mock(UserLlmUsageLimiter, { ensureBelowLimit: () => held.hold }),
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
            layerChatTest(
              { chats: chatsReading(answeredChat), messages: messages.mock, runs: runs.mock },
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
          const error = yield* ask('Hello').pipe(Effect.flip)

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
      const messages = recordMessageWrites()
      const runs = recordRunWrites()
      const events = recordMessages(chatQueues)
      return Effect.gen(function* () {
        yield* interruptWhileHeld(held, ask('Hello'))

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
              chats: { getOne: () => held.hold.pipe(Effect.as(answeredChat)) },
              messages: messages.mock,
              runs: runs.mock,
            },
            { ...limitsPassing, queue: events.layer },
          ),
        ),
      )
    })

    it.effect('interrupted while a limit is checked stores nothing and sends no event', () => {
      const held = holdCall()
      const messages = recordMessageWrites()
      const runs = recordRunWrites()
      const events = recordMessages(chatQueues)
      return Effect.gen(function* () {
        yield* interruptWhileHeld(held, ask('Hello'))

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
            { chats: chatsReading(answeredChat), messages: messages.mock, runs: runs.mock },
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
