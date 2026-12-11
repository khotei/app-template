import { assert, describe, it } from '@effect/vitest'
import { assertEquals } from '@effect/vitest/utils'
import { Array as Arr, Effect, Exit, Fiber, Struct } from 'effect'

import {
  Chat,
  Message,
  Run,
  RunNotFoundError,
  RunStartedError,
  UserMessageCreated,
} from '@app-template/application/chat'
import {
  chat,
  chatId,
  firstMessage,
  holdCall,
  layerChatTest,
  owner,
  queuedRun,
  recordChatAssistant,
  sureReply,
} from '@app-template/application/chat/testing'
import type { RunEntitySet } from '@app-template/kernel/data'
import { LlmError } from '@app-template/kernel/llm/model'
import { SchemaCodec } from '@app-template/packages/schema'
import { assertSchemaEquals, recordLogs } from '@app-template/packages/testing'

import { ReplyToMessageHandler } from '#worker/queues/chat/reply-to-message.handler'

const reply = ReplyToMessageHandler.handle(
  new UserMessageCreated({
    messageId: queuedRun.userMessageId,
    chatId: queuedRun.chatId,
    userId: queuedRun.userId,
  }),
)

const readRun = (run: Run) => () => SchemaCodec.encode(Run)(run).pipe(Effect.asSome)

const readChat = () => SchemaCodec.encode(Chat)(chat).pipe(Effect.asSome)

const generating = new Run({ ...queuedRun, status: 'generating' })

/** Each log line as its level and message. */
const levels = (logs: ReadonlyArray<ReadonlyArray<unknown>>) =>
  Arr.map(logs, (line) => Arr.take(line, 2))

describe('ReplyToMessageHandler.handle', () => {
  it.effect(
    'reply ends on LlmError after one call with a warning, the Run failed with its text and no reply written',
    () => {
      const error = new LlmError({ message: '401 invalid x-api-key' })
      const assistant = recordChatAssistant({ reply: Effect.fail(error) })
      const { logs, layer: logger } = recordLogs()
      const updates: Array<RunEntitySet> = []
      return Effect.gen(function* () {
        yield* reply

        assert.deepStrictEqual(
          Arr.map(updates, ({ status }) => status),
          ['generating', 'failed'],
        )
        assert.include(updates.at(-1)?.failure?.cause, error.message)
        assert.strictEqual((yield* assistant.contexts).length, 1)
        assert.deepStrictEqual(levels(logs), [['Warn', 'reply failed']])
        assert.strictEqual(logs[0]?.[2], error)
      }).pipe(
        Effect.provide([
          layerChatTest(
            {
              runs: {
                selectOne: readRun(queuedRun),
                update: (set) =>
                  Effect.sync(() => {
                    updates.push(set)
                  }),
              },
              // No `insert`: a reply written would die on it.
              chats: { selectOne: readChat },
              messages: {
                selectMany: () => Effect.all([SchemaCodec.encode(Message)(firstMessage)]),
              },
            },
            { assistant: assistant.layer },
          ),
          logger,
        ]),
      )
    },
  )

  it.effect(
    "reply on the assistant's error dies, logging nothing, when its Run goes meanwhile",
    () => {
      const refused = new LlmError({ message: 'stop_reason refusal' })
      const { logs, layer: logger } = recordLogs()
      return Effect.gen(function* () {
        const exit = yield* reply.pipe(Effect.exit)

        assert.isTrue(Exit.hasDies(exit))
        assert.deepStrictEqual(logs, [])
      }).pipe(
        Effect.provide([
          layerChatTest(
            {
              runs: {
                selectOne: readRun(queuedRun),
                // The Run is gone once started, so the guarded failed write touches no row.
                update: (set) =>
                  set.status === 'failed' ? Effect.die('no run was updated') : Effect.void,
              },
              chats: { selectOne: readChat },
              messages: {
                selectMany: () => Effect.all([SchemaCodec.encode(Message)(firstMessage)]),
              },
            },
            { assistant: recordChatAssistant({ reply: Effect.fail(refused) }).layer },
          ),
          logger,
        ]),
      )
    },
  )

  it.effect("reply skips a message with no active Run, logged under the event's ids", () => {
    const assistant = recordChatAssistant({ reply: Effect.never })
    const { logs, layer: logger } = recordLogs('messageId', 'chatId', 'userId')
    return Effect.gen(function* () {
      yield* reply

      assertEquals(yield* assistant.contexts, [])
      assert.deepStrictEqual(Arr.map(logs, Arr.take(5)), [
        ['Info', 'reply skipped', queuedRun.userMessageId, chatId, owner],
      ])
      assertSchemaEquals(
        RunNotFoundError,
        logs[0]?.[5],
        new RunNotFoundError({ where: { userMessageId: queuedRun.userMessageId } }),
      )
    }).pipe(
      Effect.provide([
        layerChatTest(
          { runs: { selectOne: () => Effect.succeedNone } },
          { assistant: assistant.layer },
        ),
        logger,
      ]),
    )
  })

  it.effect('reply fails a Run a dead worker left started, with a warning, unasked', () => {
    const assistant = recordChatAssistant({ reply: Effect.never })
    const { logs, layer: logger } = recordLogs()
    const updates: Array<RunEntitySet> = []
    return Effect.gen(function* () {
      yield* reply

      assert.deepStrictEqual(
        Arr.map(updates, ({ status }) => status),
        ['failed'],
      )
      assert.include(
        updates.at(-1)?.failure?.cause,
        `Run ${generating.id} was started by a worker that stopped before it ended`,
      )
      assertEquals(yield* assistant.contexts, [])
      assert.deepStrictEqual(levels(logs), [['Warn', 'reply failed']])
      const logged = logs[0]?.[2]
      assert.instanceOf(logged, RunStartedError)
      assert.deepStrictEqual(Struct.pick(logged, ['id']), { id: generating.id })
    }).pipe(
      Effect.provide([
        layerChatTest(
          {
            runs: {
              selectOne: readRun(generating),
              update: (set) =>
                Effect.sync(() => {
                  updates.push(set)
                }),
            },
          },
          { assistant: assistant.layer },
        ),
        logger,
      ]),
    )
  })

  it.effect('reply dies, logging nothing, on a started Run settled before it fails it', () => {
    const { logs, layer: logger } = recordLogs()
    return Effect.gen(function* () {
      const exit = yield* reply.pipe(Effect.exit)

      assert.isTrue(Exit.hasDies(exit))
      assert.deepStrictEqual(logs, [])
    }).pipe(
      Effect.provide([
        layerChatTest(
          {
            runs: {
              selectOne: readRun(generating),
              update: () => Effect.die('no run was updated'),
            },
          },
          { assistant: recordChatAssistant({ reply: Effect.never }).layer },
        ),
        logger,
      ]),
    )
  })

  it.effect('reply interrupted while the assistant answers warns once, with the interrupt', () => {
    const held = holdCall()
    const assistant = recordChatAssistant({ reply: held.hold.pipe(Effect.andThen(Effect.never)) })
    const { logs, layer: logger } = recordLogs()
    return Effect.gen(function* () {
      const running = yield* Effect.forkChild(reply)
      yield* held.reached
      yield* Fiber.interrupt(running)

      assert.deepStrictEqual(logs, [['Warn', 'reply interrupted']])
    }).pipe(
      Effect.provide([
        layerChatTest(
          {
            runs: { selectOne: readRun(queuedRun), update: () => Effect.void },
            chats: { selectOne: readChat },
            messages: { selectMany: () => Effect.all([SchemaCodec.encode(Message)(firstMessage)]) },
          },
          { assistant: assistant.layer },
        ),
        logger,
      ]),
    )
  })

  it.effect('reply interrupted while its end is written warns it interrupted, its Run done', () => {
    const held = holdCall()
    const { logs, layer: logger } = recordLogs()
    const updates: Array<RunEntitySet> = []
    return Effect.gen(function* () {
      const running = yield* Effect.forkChild(reply)
      yield* held.reached
      const interrupting = yield* Fiber.interrupt(running).pipe(
        Effect.forkChild({ startImmediately: true }),
      )
      yield* held.release
      yield* Fiber.join(interrupting)

      assert.deepStrictEqual(
        Arr.map(updates, ({ status }) => status),
        ['generating', 'done'],
      )
      assert.deepStrictEqual(levels(logs), [['Warn', 'reply interrupted']])
    }).pipe(
      Effect.provide([
        layerChatTest(
          {
            runs: {
              selectOne: readRun(queuedRun),
              update: (set) =>
                Effect.sync(() => {
                  updates.push(set)
                }),
            },
            chats: { selectOne: readChat },
            messages: {
              selectMany: () => Effect.all([SchemaCodec.encode(Message)(firstMessage)]),
              // The reply's write waits here, inside the transaction that ends the Run.
              insert: () => held.hold,
            },
          },
          { assistant: recordChatAssistant({ reply: Effect.succeed(sureReply) }).layer },
        ),
        logger,
      ]),
    )
  })
})
