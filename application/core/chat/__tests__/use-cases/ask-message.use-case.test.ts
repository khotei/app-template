import { assert, describe, it } from '@effect/vitest'
import { Array as Arr, DateTime, Effect, Layer, Option, Ref, Struct } from 'effect'

import { LlmUsageGlobalBudgetLimiter, UserLlmUsageLimiter } from '@app-template/application/usage'
import { LlmUsageLimitReachedError } from '@app-template/application/usage/domain'
import { recordMessages } from '@app-template/packages/aws/queue/testing'
import { assertSchemaEquals, epoch, recordLogs } from '@app-template/packages/testing'

import { type Chat, ChatNotFoundError } from '#chat/domain/chat/chat.model'
import { UserMessage } from '#chat/domain/message/message.model'
import { RunLimit } from '#chat/domain/run-limit/run-limit.model'
import { FailedRun, type Run, RunActiveError } from '#chat/domain/run/run.model'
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
  firstMessageStored,
  owner,
  queuedRun,
  readQueued,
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
      "reads the chat, then inserts the user's message and its Run queued for the message stored in one transaction, writing no chat, then sends the message's event, returning the message with its Run",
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

          assert.deepStrictEqual(asked, new UserMessage({ ...firstMessageStored, run: queuedRun }))
          assert.deepStrictEqual(yield* Ref.get(counted), [
            { chatReads: 1, messageWrites: 0, runWrites: 0 },
            { chatReads: 1, messageWrites: 1, runWrites: 1 },
          ])
          assert.deepStrictEqual(yield* chats.reads, [{ id: chat.id, userId: owner }])
          assert.deepStrictEqual(yield* messages.inserts, [
            {
              author: 'user',
              chatId: chat.id,
              text: 'Plan a weekend in Lisbon',
              userId: owner,
            },
          ])
          assert.deepStrictEqual(yield* runs.inserts, [
            {
              chatId: chat.id,
              status: 'queued',
              userId: owner,
              userMessageId: firstMessageStored.id,
            },
          ])
          assert.deepStrictEqual(yield* events.sent, [new UserMessageCreated(idsOf(queuedRun))])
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
        const runs = recordRunWrites({ inserted: readQueued })
        return Effect.gen(function* () {
          const asked = yield* ask('And in Porto?')

          const updates = yield* runs.updates
          assert.instanceOf(asked.run, FailedRun)
          assert.include(asked.run.failure.cause, 'SQS is unavailable')
          const failed = { ...readQueued, failure: asked.run.failure, status: 'failed' } as const
          assert.deepStrictEqual(updates, [
            { set: new FailedRun(failed), where: { id: readQueued.id, status: ['queued'] } },
          ])
          assert.deepStrictEqual(asked.run, new FailedRun({ ...failed, updatedAt: epoch }))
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
      "a refused send whose Run a worker settled meanwhile dies on the write's guard, failing no later Run",
      () => {
        const runs = recordRunWrites()
        const unwritten = 'no run was updated'
        return Effect.gen(function* () {
          const defect = yield* ask('And in Porto?').pipe(
            Effect.andThen(Effect.die('the ask succeeded')),
            Effect.catchDefect((died) => Effect.succeed(died)),
          )

          assert.strictEqual(defect, unwritten)
          assert.deepStrictEqual(
            Arr.map(yield* runs.updates, ({ where }) => where),
            [{ id: queuedRun.id, status: ['queued'] }],
          )
        }).pipe(
          Effect.provide(
            layerChatTest(
              {
                chats: chatsReading(answeredChat),
                messages: recordMessageWrites().mock,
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
              runs: { insert: () => held.hold.pipe(Effect.as(queuedRun)) },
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
                runs: { insert: () => held.hold.pipe(Effect.as(queuedRun)) },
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
