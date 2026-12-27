import { assert, describe, it } from '@effect/vitest'
import { Array as Arr, DateTime, Effect, Layer, Option, Struct } from 'effect'
import { Spy } from 'effect/testing'

import { UserLlmUsageLimiter } from '@app-template/application/usage'
import { layerMessageQueueTest, recordMessages } from '@app-template/packages/aws/queue/testing'
import { DbTransaction } from '@app-template/packages/db'
import { assertSchemaEquals, isUuidV7, ranWith, recordLogs } from '@app-template/packages/testing'

import { ChatNotFoundError } from '#chat/domain/chat/chat.model'
import { UserMessage } from '#chat/domain/message/message.model'
import { RunLimit } from '#chat/domain/run-limit/run-limit.model'
import { FailedRun, QueuedRun, RunActiveError } from '#chat/domain/run/run.model'
import { ChatInitialized, UserMessageCreated } from '#chat/infra/queues/chat.events'
import { AskMessageUseCase } from '#chat/use-cases/ask-message.use-case'
import {
  BudgetsPassingTest,
  limitReached,
  limitsPassing,
  UsagesRefusingTest,
} from '#testing/chat/chat-limiter.test-fake'
import { chatQueues, layerRefusingQueueTest } from '#testing/chat/chat-queue.test-fake'
import {
  recordChatReads,
  recordMessageWrites,
  recordRunWrites,
  stubChatRead,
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
import { layerChatTest } from '#testing/chat/chat.test-layer'
import { holdCall, idsOf, interruptWhileHeld, runMoves } from '#testing/chat/chat.test-util'

/** A chat an ask has reached before. */
const answeredChat = withNewest(completedRun)

const ask = Effect.fnUntraced(function* (text: string) {
  const asks = yield* AskMessageUseCase
  return yield* asks.ask({ id: chat.id, userId: owner }, text)
})

describe('AskMessageUseCase', () => {
  describe('ask', () => {
    it.effect(
      "reads the chat, inserts the user's message, a new id on it, and the Run queued for it, writing no chat, and sends the message's event, returning the message with its Run",
      () => {
        const chats = recordChatReads(answeredChat)
        const messages = recordMessageWrites()
        const runs = recordRunWrites()
        const events = recordMessages(chatQueues)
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
          assert.deepStrictEqual(yield* chats.reads, [{ id: chat.id, userId: owner }])
          assert.deepStrictEqual(yield* runs.inserts, [run])
          assert.deepStrictEqual(yield* messages.inserts, [asked])
          assert.deepStrictEqual(yield* events.sent, [new UserMessageCreated(idsOf(run))])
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
                chats: stubChatRead(withNewest(startedRun)),
                messages: messages.mock,
                runs: runs.mock,
              },
              { budgets: BudgetsPassingTest, queue: events.layer, usages: UsagesRefusingTest },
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
        const messages = recordMessageWrites()
        return Effect.gen(function* () {
          const asked = yield* ask('And in Porto?')

          const [stored] = yield* runs.inserts
          const [inserted] = yield* messages.inserts
          assert.instanceOf(stored, QueuedRun)
          assert.instanceOf(inserted, UserMessage)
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
          assert.deepStrictEqual(
            asked,
            new UserMessage({
              ...inserted,
              run: new FailedRun({ ...failed, updatedAt: writtenAt }),
            }),
          )
        }).pipe(
          Effect.provide(
            layerChatTest(
              {
                chats: stubChatRead(answeredChat),
                messages: messages.mock,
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
              chats: stubChatRead(answeredChat),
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
              chats: stubChatRead(answeredChat),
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
                chats: stubChatRead(chat),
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
        const tried = Spy.effect(Effect.void)
        return Effect.gen(function* () {
          const asked = yield* ask('Plan a weekend in Lisbon')

          assert.deepStrictEqual(
            [Spy.runs(tried).length, asked.text],
            [2, 'Plan a weekend in Lisbon'],
          )
        }).pipe(
          Effect.provide(
            layerChatTest(
              {
                chats: stubChatRead(chat),
                messages: recordMessageWrites().mock,
                runs: recordRunWrites().mock,
              },
              { ...limitsPassing, queue: layerRefusingQueueTest(tried) },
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
                chats: stubChatRead(chat),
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
              chats: stubChatRead(chat),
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
      "reads the chat, then checks the limits with the owner, then stores the user's message and its Run in one transaction, then sends the message's event",
      () => {
        const record = Spy.effect((_call: string) => Effect.void)
        return Effect.gen(function* () {
          yield* ask('Hello')

          assert.deepStrictEqual(yield* ranWith(record), [
            'chat read',
            `spend of ${owner}`,
            'transaction', // at its open
            'message inserted',
            'Run inserted',
            'transaction', // at its close
            'event sent',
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
                budgets: BudgetsPassingTest,
                queue: layerMessageQueueTest(chatQueues, () => record('event sent')),
                transaction: DbTransaction.layerTestAround(record('transaction')),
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
              { chats: stubChatRead(answeredChat), messages: messages.mock, runs: runs.mock },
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
  })
})
