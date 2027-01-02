import { assert, describe, it } from '@effect/vitest'
import { Array as Arr, DateTime, Effect, Layer, Option, Struct } from 'effect'
import { Spy, TestClock } from 'effect/testing'

import { Chat, type ChatTitle, FailedRun, QueuedRun, UserMessage } from '@app-template/domain/chat'
import {
  cancelledRun,
  chat,
  firstMessage,
  lisbonWeekend,
  owner,
  queuedRun,
} from '@app-template/domain/chat/testing'
import {
  holdCall,
  interruptWhileHeld,
  isUuidV7,
  ranWith,
  recordLogs,
} from '@app-template/packages/testing'

import { layerMessageQueueTest, recordMessages } from '#aws/queue/testing'
import { ChatInitialized, UserMessageCreated } from '#chat/infra/queues/chat.events'
import { CreateChatUseCase } from '#chat/use-cases/create-chat.use-case'
import { DbTransaction } from '#db'
import {
  BudgetsPassingTest,
  limitReached,
  limitsPassing,
  UsagesRefusingTest,
} from '#testing/chat/chat-limiter.test-fake'
import { chatQueues, layerRefusingQueueTest } from '#testing/chat/chat-queue.test-fake'
import {
  recordChatWrites,
  recordMessageWrites,
  recordRunWrites,
} from '#testing/chat/chat-repository.test-fake'
import { layerChatTest } from '#testing/chat/chat.test-layer'
import { idsOf } from '#testing/chat/chat.test-util'
import { UserLlmUsageLimiter } from '#usage'

const create = Effect.fnUntraced(function* (title: Option.Option<ChatTitle> = Option.none()) {
  const creations = yield* CreateChatUseCase
  return yield* creations.create({ title, userId: owner }, firstMessage.text)
})

describe('CreateChatUseCase', () => {
  describe('create', () => {
    it.effect(
      "with no title inserts an untitled chat, its first message and the Run queued for it, a new id on each, and sends the message's event, then the chat's initialization, returning the chat with its Run",
      () => {
        const chats = recordChatWrites()
        const messages = recordMessageWrites()
        const runs = recordRunWrites()
        const events = recordMessages(chatQueues)
        return Effect.gen(function* () {
          const created = yield* create()

          const [run] = yield* runs.inserts
          assert.instanceOf(run, QueuedRun)
          assert.isTrue(isUuidV7(created.id) && isUuidV7(run.id) && isUuidV7(run.userMessageId))
          assert.lengthOf(Arr.dedupe([created.id, run.id, run.userMessageId]), 3)
          assert.deepStrictEqual(
            run,
            new QueuedRun({
              ...queuedRun,
              chatId: created.id,
              id: run.id,
              userMessageId: run.userMessageId,
            }),
          )
          const stored = new Chat({ ...chat, id: created.id })
          assert.deepStrictEqual(yield* chats.inserts, [stored])
          assert.deepStrictEqual(yield* messages.inserts, [
            new UserMessage({
              ...firstMessage,
              chatId: created.id,
              id: run.userMessageId,
              run,
            }),
          ])
          assert.deepStrictEqual(created, new Chat({ ...stored, run: Option.some(run) }))
          assert.deepStrictEqual(yield* events.sent, [
            new UserMessageCreated(idsOf(run)),
            new ChatInitialized(idsOf(run)),
          ])
        }).pipe(
          Effect.provide(
            layerChatTest(
              {
                chats: Struct.pick(chats.mock, ['insert']),
                messages: messages.mock,
                runs: runs.mock,
              },
              { ...limitsPassing, queue: events.layer },
            ),
          ),
        )
      },
    )

    it.effect("with a title stores the chat titled, and sends the message's event alone", () => {
      const chats = recordChatWrites()
      const events = recordMessages(chatQueues)
      return Effect.gen(function* () {
        const created = yield* create(Option.some(lisbonWeekend))

        assert.deepStrictEqual(created.title, Option.some(lisbonWeekend))
        assert.deepStrictEqual(
          Arr.map(yield* chats.inserts, ({ title }) => title),
          [Option.some(lisbonWeekend)],
        )
        assert.deepStrictEqual(
          Arr.map(yield* events.sent, ({ _tag }) => _tag),
          ['UserMessageCreated'],
        )
      }).pipe(
        Effect.provide(
          layerChatTest(
            {
              chats: Struct.pick(chats.mock, ['insert']),
              messages: recordMessageWrites().mock,
              runs: recordRunWrites().mock,
            },
            { ...limitsPassing, queue: events.layer },
          ),
        ),
      )
    })

    it.effect(
      "fails the Run as stored on SQS's refusal, with its text, under the status it was stored in, and returns the chat with the Run that write stored",
      () => {
        // Past `epoch`, when the Run is stored, so a Run answered as it was stored differs.
        const writtenAt = DateTime.makeUnsafe(1000)
        // The chat is answered past the time it was stored at, so one that took a new time differs.
        const refusedLater = TestClock.adjust('1 second')
        const chats = recordChatWrites()
        const runs = recordRunWrites({ writtenAt })
        return Effect.gen(function* () {
          const created = yield* create()

          const [stored] = yield* runs.inserts
          const [inserted] = yield* chats.inserts
          const run = yield* Effect.fromOption(created.run)
          assert.instanceOf(stored, QueuedRun)
          assert.instanceOf(inserted, Chat)
          assert.instanceOf(run, FailedRun)
          assert.include(run.failure.cause, 'SQS is unavailable')
          const failed = new FailedRun({ ...stored, failure: run.failure, status: 'failed' })
          assert.deepStrictEqual(yield* runs.updates, [
            { run: failed, where: { status: ['queued'] } },
          ])
          assert.deepStrictEqual(
            created,
            new Chat({
              ...inserted,
              run: Option.some(new FailedRun({ ...failed, updatedAt: writtenAt })),
            }),
          )
        }).pipe(
          Effect.provide(
            layerChatTest(
              {
                chats: Struct.pick(chats.mock, ['insert']),
                messages: recordMessageWrites().mock,
                runs: { ...runs.mock, getOne: () => Effect.succeed(queuedRun) },
              },
              { ...limitsPassing, queue: layerRefusingQueueTest(refusedLater) },
            ),
          ),
        )
      },
    )

    it.effect(
      'a refused send whose Run was cancelled meanwhile returns the chat with it cancelled, writing nothing',
      () => {
        const runs = recordRunWrites()
        return Effect.gen(function* () {
          const created = yield* create()

          assert.deepStrictEqual(created.run, Option.some(cancelledRun))
          assert.deepStrictEqual(yield* runs.updates, [])
        }).pipe(
          Effect.provide(
            layerChatTest(
              {
                chats: Struct.pick(recordChatWrites().mock, ['insert']),
                messages: recordMessageWrites().mock,
                runs: { ...runs.mock, getOne: () => Effect.succeed(cancelledRun) },
              },
              { ...limitsPassing, queue: layerRefusingQueueTest() },
            ),
          ),
        )
      },
    )

    it.effect("whose message's send SQS refuses still tries the chat's initialization", () => {
      const tried = Spy.effect(Effect.void)
      return Effect.gen(function* () {
        yield* create()

        assert.strictEqual(Spy.runs(tried).length, 2)
      }).pipe(
        Effect.provide(
          layerChatTest(
            {
              chats: Struct.pick(recordChatWrites().mock, ['insert']),
              messages: recordMessageWrites().mock,
              runs: { ...recordRunWrites().mock, getOne: () => Effect.succeed(queuedRun) },
            },
            { ...limitsPassing, queue: layerRefusingQueueTest(tried) },
          ),
        ),
      )
    })

    it.effect('whose initialization SQS refuses logs it skipped at Info', () => {
      const { logs, layer: logger } = recordLogs()
      return Effect.gen(function* () {
        yield* create()

        assert.deepInclude(
          Arr.map(logs, (line) => Struct.pick(line, ['level', 'message'])),
          { level: 'Info', message: 'chat initialization skipped' },
        )
      }).pipe(
        Effect.provide([
          layerChatTest(
            {
              chats: Struct.pick(recordChatWrites().mock, ['insert']),
              messages: recordMessageWrites().mock,
              runs: { ...recordRunWrites().mock, getOne: () => Effect.succeed(queuedRun) },
            },
            { ...limitsPassing, queue: layerRefusingQueueTest() },
          ),
          logger,
        ]),
      )
    })

    it.effect('whose every send dies returns the chat with its Run failed', () => {
      const { logs, layer: logger } = recordLogs()
      const queue = layerMessageQueueTest(chatQueues, () => Effect.die('the client is gone'))
      return Effect.gen(function* () {
        const created = yield* create()

        const run = yield* Effect.fromOption(created.run)
        assert.instanceOf(run, FailedRun)
        assert.include(run.failure.cause, 'the client is gone')
        assert.deepStrictEqual(logs, [
          { annotations: {}, level: 'Info', message: 'chat initialization skipped' },
        ])
      }).pipe(
        Effect.provide([
          layerChatTest(
            {
              chats: Struct.pick(recordChatWrites().mock, ['insert']),
              messages: recordMessageWrites().mock,
              runs: { ...recordRunWrites().mock, getOne: () => Effect.succeed(queuedRun) },
            },
            { ...limitsPassing, queue },
          ),
          logger,
        ]),
      )
    })

    it.effect('interrupted while its Run is stored still sends both its events', () => {
      const held = holdCall()
      const events = recordMessages(chatQueues)
      return Effect.gen(function* () {
        yield* interruptWhileHeld(held, create())

        assert.deepStrictEqual(
          Arr.map(yield* events.sent, ({ _tag }) => _tag),
          ['UserMessageCreated', 'ChatInitialized'],
        )
      }).pipe(
        Effect.provide(
          layerChatTest(
            {
              chats: Struct.pick(recordChatWrites().mock, ['insert']),
              messages: recordMessageWrites().mock,
              runs: recordRunWrites({ before: held.hold }).mock,
            },
            { ...limitsPassing, queue: events.layer },
          ),
        ),
      )
    })

    it.effect(
      "checks the limits with the owner, then stores the chat, its message and the message's Run in one transaction, then sends the events",
      () => {
        const record = Spy.effect((_call: string) => Effect.void)
        return Effect.gen(function* () {
          yield* create()

          assert.deepStrictEqual(yield* ranWith(record), [
            `spend of ${owner}`,
            'transaction', // at its open
            'chat inserted',
            'message inserted',
            'Run inserted',
            'transaction', // at its close
            'event sent',
            'event sent',
          ])
        }).pipe(
          Effect.provide(
            layerChatTest(
              {
                chats: Struct.pick(recordChatWrites({}, { before: record('chat inserted') }).mock, [
                  'insert',
                ]),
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
      'of a user past their spend fails with LlmUsageLimitReachedError, storing nothing and sending no event',
      () => {
        const chats = recordChatWrites()
        const messages = recordMessageWrites()
        const runs = recordRunWrites()
        const events = recordMessages(chatQueues)
        return Effect.gen(function* () {
          const error = yield* create().pipe(Effect.flip)

          assert.strictEqual(error, limitReached)
          assert.deepStrictEqual(
            {
              chats: yield* chats.inserts,
              messages: yield* messages.inserts,
              runs: yield* runs.inserts,
              sent: yield* events.sent,
            },
            { chats: [], messages: [], runs: [], sent: [] },
          )
        }).pipe(
          Effect.provide(
            layerChatTest(
              {
                chats: Struct.pick(chats.mock, ['insert']),
                messages: messages.mock,
                runs: runs.mock,
              },
              { budgets: BudgetsPassingTest, queue: events.layer, usages: UsagesRefusingTest },
            ),
          ),
        )
      },
    )
  })
})
