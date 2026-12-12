import { assert, describe, it } from '@effect/vitest'
import { assertEquals } from '@effect/vitest/utils'
import { Array as Arr, DateTime, Effect, Exit, Fiber, Option, Struct } from 'effect'

import type { ChatEntitySelectWhere } from '@app-template/kernel/data'
import { recordMessages } from '@app-template/packages/aws/queue/testing'
import { SchemaCodec } from '@app-template/packages/schema'
import { assertSchemaEquals, epoch, isUuidV7 } from '@app-template/packages/testing'

import { Chat, ChatNotFoundError } from '#chat/domain/chat.model'
import { Message } from '#chat/domain/message.model'
import { Run, RunActiveError, RunNotRetryableError } from '#chat/domain/run.model'
import { MessageRetried, UserMessageCreated } from '#chat/queues/chat.events'
import { AskChatService } from '#chat/services/ask-chat.service'
import {
  assistantMessageAt,
  chat,
  firstMessage,
  owner,
  queuedRun,
  runUsage,
} from '#testing/chat/chat.test-fixture'
import { layerChatTest } from '#testing/chat/chat.test-layer'
import { holdCall } from '#testing/chat/chat.test-util'
import { chatQueues, layerRefusingQueueTest } from '#testing/chat/chat-queue.test-fake'
import {
  recordMessageWrites,
  recordRunWrites,
  rowOf,
} from '#testing/chat/chat-repository.test-fake'

const withNewest = (newest: Run) => new Chat({ ...chat, run: Option.some(newest) })

const failedRun = new Run({
  ...queuedRun,
  status: 'failed',
  failure: Option.some({ cause: '529 overloaded' }),
})

const reply = assistantMessageAt(1, 'Sure.')

const doneRun = new Run({
  ...queuedRun,
  status: 'done',
  assistantMessageId: Option.some(reply.id),
  usage: Option.some(runUsage),
})

/** A chat an ask has reached before. */
const answeredChat = withNewest(doneRun)

/** The fields of each event that names the Run's user message. */
const idsOf = (run: Run) => ({
  chatId: run.chatId,
  userId: run.userId,
  messageId: run.userMessageId,
})

const ask = Effect.fnUntraced(function* (text: string, read: Chat = answeredChat) {
  const asks = yield* AskChatService
  return yield* asks.ask(read, text)
})

/** The owner's chat each retry acts in; the store's read decides what it holds. */
const inChat = { id: chat.id, userId: owner }

const retry = Effect.fnUntraced(function* (where = inChat) {
  const asks = yield* AskChatService
  return yield* asks.retry(where)
})

describe('AskChatService', () => {
  it.live(
    "ask inserts the user message and its queued Run, writing no chat, then sends the message's event, returning the message with its Run",
    () => {
      const messages = recordMessageWrites()
      const runs = recordRunWrites()
      const events = recordMessages(chatQueues)
      return Effect.gen(function* () {
        const asked = yield* ask('Plan a weekend in Lisbon')

        const userMessage = yield* SchemaCodec.decode(Message.insert)(
          Arr.getUnsafe(yield* messages.inserts, 0),
        )
        const run = Option.getOrThrow(asked.run)
        const sentAt = userMessage.createdAt
        assert.isTrue(DateTime.isGreaterThan(sentAt, epoch))
        assert.isTrue(DateTime.isGreaterThanOrEqualTo(run.createdAt, sentAt))
        assert.isTrue(isUuidV7(userMessage.id) && isUuidV7(run.id))
        assertEquals(
          asked,
          new Message({
            ...userMessage,
            run: Option.some(
              new Run({
                ...Struct.pick(run, ['id', 'createdAt', 'updatedAt']),
                chatId: chat.id,
                userId: chat.userId,
                userMessageId: userMessage.id,
              }),
            ),
          }),
        )
        assert.deepStrictEqual(yield* messages.inserts, [
          yield* SchemaCodec.encode(Message.insert)({
            author: 'user',
            id: userMessage.id,
            chatId: chat.id,
            userId: chat.userId,
            text: 'Plan a weekend in Lisbon',
            createdAt: sentAt,
          }),
        ])
        assert.deepStrictEqual(yield* runs.inserts, [yield* SchemaCodec.encode(Run)(run)])
        assertEquals(yield* events.sent, [new UserMessageCreated(idsOf(run))])
      }).pipe(
        Effect.provide(
          layerChatTest({ messages: messages.mock, runs: runs.mock }, { queue: events.layer }),
        ),
      )
    },
  )

  it.effect(
    "ask fails the Run with the text of SQS's refusal, and returns the message with the failed Run",
    () => {
      const runs = recordRunWrites()
      return Effect.gen(function* () {
        const asked = yield* ask('And in Porto?')

        const sent = Option.getOrThrow(asked.run)
        assert.strictEqual(sent.status, 'failed')
        assert.include(Option.getOrThrow(sent.failure).cause, 'SQS is unavailable')
        assert.deepStrictEqual(
          Arr.map(yield* runs.updates, ({ set }) => set.status),
          ['failed'],
        )
      }).pipe(
        Effect.provide(
          layerChatTest(
            { messages: { insert: () => Effect.void }, runs: runs.mock },
            { queue: layerRefusingQueueTest() },
          ),
        ),
      )
    },
  )

  it.effect("retry's refused send fails the Run it stored, by its id, reading no Run", () => {
    // No `selectOne`: a read of the message's active Run, a later retry's, would die on it.
    const runs = recordRunWrites()
    return Effect.gen(function* () {
      const sent = yield* retry()

      assert.deepStrictEqual(
        Arr.map(yield* runs.updates, ({ set, where }) => ({ status: set.status, where })),
        [{ status: 'failed', where: { id: sent.id, status: 'queued' } }],
      )
      assert.deepStrictEqual(
        { stored: Arr.map(yield* runs.inserts, ({ id }) => id), status: sent.status },
        { stored: [sent.id], status: 'failed' },
      )
    }).pipe(
      Effect.provide(
        layerChatTest(
          { chats: { selectOne: rowOf(Chat)(withNewest(failedRun)) }, runs: runs.mock },
          { queue: layerRefusingQueueTest() },
        ),
      ),
    )
  })

  it.effect(
    "a refused send whose Run a worker settled meanwhile dies on the write's guard, failing no later Run",
    () => {
      const runs = recordRunWrites()
      return Effect.gen(function* () {
        const exit = yield* retry().pipe(Effect.exit)

        assert.isTrue(Exit.hasDies(exit))
        assert.deepStrictEqual(
          Arr.map(yield* runs.updates, ({ where }) => where.status),
          ['queued'],
        )
      }).pipe(
        Effect.provide(
          layerChatTest(
            {
              chats: { selectOne: rowOf(Chat)(withNewest(failedRun)) },
              runs: {
                ...runs.mock,
                // The Run stored is no longer queued, so the guarded write touches no row.
                update: (set, where) =>
                  runs.mock
                    .update(set, where)
                    .pipe(Effect.andThen(Effect.die('no run was updated'))),
              },
            },
            { queue: layerRefusingQueueTest() },
          ),
        ),
      )
    },
  )

  it.effect('ask interrupted while SQS refuses its event still fails the Run', () => {
    const held = holdCall()
    const runs = recordRunWrites()
    return Effect.gen(function* () {
      const running = yield* ask('And in Porto?').pipe(Effect.forkChild)
      yield* held.reached
      const interrupting = yield* Fiber.interrupt(running).pipe(
        Effect.forkChild({ startImmediately: true }),
      )
      yield* held.release
      yield* Fiber.join(interrupting)

      assert.deepStrictEqual(
        Arr.map(yield* runs.updates, ({ set }) => set.status),
        ['failed'],
      )
    }).pipe(
      Effect.provide(
        layerChatTest(
          { messages: { insert: () => Effect.void }, runs: runs.mock },
          { queue: layerRefusingQueueTest(held.hold) },
        ),
      ),
    )
  })

  it.effect.each([
    {
      name: 'ask',
      interrupted: ask('Plan a weekend in Lisbon'),
      read: answeredChat,
      sent: ['UserMessageCreated'],
    },
    { name: 'retry', interrupted: retry(), read: withNewest(failedRun), sent: ['MessageRetried'] },
  ])(
    '$name interrupted while its Run is stored still sends its event',
    ({ interrupted, read, sent }) => {
      const held = holdCall()
      const events = recordMessages(chatQueues)
      return Effect.gen(function* () {
        const running = yield* Effect.forkChild(interrupted)
        yield* held.reached
        const interrupting = yield* Fiber.interrupt(running).pipe(
          Effect.forkChild({ startImmediately: true }),
        )
        yield* held.release
        yield* Fiber.join(interrupting)

        assert.deepStrictEqual(
          Arr.map(yield* events.sent, ({ _tag }) => _tag),
          sent,
        )
      }).pipe(
        Effect.provide(
          layerChatTest(
            {
              chats: { selectOne: rowOf(Chat)(read) },
              messages: { insert: () => Effect.void },
              runs: { insert: () => held.hold },
            },
            { queue: events.layer },
          ),
        ),
      )
    },
  )

  it.effect('ask while a Run is in work is RunActiveError before any write or event', () => {
    const events = recordMessages(chatQueues)
    return Effect.gen(function* () {
      const refused = yield* ask('And in Porto?', withNewest(queuedRun)).pipe(Effect.flip)

      assertSchemaEquals(RunActiveError, refused, new RunActiveError({ id: queuedRun.id }))
      assertEquals(yield* events.sent, [])
    }).pipe(Effect.provide(layerChatTest({}, { queue: events.layer })))
  })

  it.effect.each([
    { name: 'while a Run is in work', read: withNewest(queuedRun) },
    { name: "when the chat's newest Run is done", read: withNewest(doneRun) },
  ])('retry $name is RunNotRetryableError before any write or event', ({ read }) => {
    const events = recordMessages(chatQueues)
    return Effect.gen(function* () {
      const refused = yield* retry().pipe(Effect.flip)

      assertSchemaEquals(RunNotRetryableError, refused, new RunNotRetryableError())
      assertEquals(yield* events.sent, [])
    }).pipe(
      Effect.provide(
        layerChatTest({ chats: { selectOne: rowOf(Chat)(read) } }, { queue: events.layer }),
      ),
    )
  })

  it.effect(
    "retry after a failed Run inserts a new queued Run of its message, then sends the retry's event",
    () => {
      const messages = recordMessageWrites()
      const runs = recordRunWrites()
      const events = recordMessages(chatQueues)
      return Effect.gen(function* () {
        const retried = yield* retry()

        assertSchemaEquals(
          Run,
          retried,
          new Run({
            id: retried.id,
            chatId: chat.id,
            userId: chat.userId,
            userMessageId: firstMessage.id,
            createdAt: retried.createdAt,
            updatedAt: retried.createdAt,
          }),
        )
        assert.deepStrictEqual(yield* runs.inserts, [yield* SchemaCodec.encode(Run)(retried)])
        assert.deepStrictEqual(yield* messages.inserts, [])
        assertEquals(yield* events.sent, [new MessageRetried(idsOf(retried))])
      }).pipe(
        Effect.provide(
          layerChatTest(
            {
              chats: { selectOne: rowOf(Chat)(withNewest(failedRun)) },
              messages: messages.mock,
              runs: runs.mock,
            },
            { queue: events.layer },
          ),
        ),
      )
    },
  )

  it.effect(
    'retry in a chat the store finds none of for the user is ChatNotFoundError before any write or event',
    () => {
      const wheres: Array<ChatEntitySelectWhere> = []
      const events = recordMessages(chatQueues)
      return Effect.gen(function* () {
        const error = yield* retry().pipe(Effect.flip)

        assertSchemaEquals(ChatNotFoundError, error, new ChatNotFoundError({ id: chat.id }))
        assert.deepStrictEqual(wheres, [{ id: chat.id, userId: owner }])
        assertEquals(yield* events.sent, [])
      }).pipe(
        Effect.provide(
          layerChatTest(
            {
              chats: {
                selectOne: (where) =>
                  Effect.sync(() => {
                    wheres.push(where)
                  }).pipe(Effect.as(Option.none())),
              },
            },
            { queue: events.layer },
          ),
        ),
      )
    },
  )

  it.effect('retry with a whole chat as its where reads the chat by its id and owner alone', () => {
    const wheres: Array<ChatEntitySelectWhere> = []
    return Effect.gen(function* () {
      yield* retry(answeredChat).pipe(Effect.flip)

      assert.deepStrictEqual(wheres, [{ id: chat.id, userId: owner }])
    }).pipe(
      Effect.provide(
        layerChatTest({
          chats: {
            selectOne: (where) =>
              Effect.sync(() => {
                wheres.push(where)
              }).pipe(Effect.as(Option.none())),
          },
        }),
      ),
    )
  })

  it.effect(
    'retry interrupted while its chat is read still stores its Run and sends its event',
    () => {
      const held = holdCall()
      const runs = recordRunWrites()
      const events = recordMessages(chatQueues)
      return Effect.gen(function* () {
        const running = yield* retry().pipe(Effect.forkChild)
        yield* held.reached
        const interrupting = yield* Fiber.interrupt(running).pipe(
          Effect.forkChild({ startImmediately: true }),
        )
        yield* held.release
        yield* Fiber.join(interrupting)

        assert.lengthOf(yield* runs.inserts, 1)
        assert.deepStrictEqual(
          Arr.map(yield* events.sent, ({ _tag }) => _tag),
          ['MessageRetried'],
        )
      }).pipe(
        Effect.provide(
          layerChatTest(
            {
              chats: {
                selectOne: () => held.hold.pipe(Effect.andThen(rowOf(Chat)(withNewest(failedRun)))),
              },
              runs: runs.mock,
            },
            { queue: events.layer },
          ),
        ),
      )
    },
  )
})
