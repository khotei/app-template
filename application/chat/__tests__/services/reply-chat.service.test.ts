import { assert, describe, it } from '@effect/vitest'
import { assertEquals } from '@effect/vitest/utils'
import {
  Array as Arr,
  DateTime,
  Effect,
  Exit,
  Fiber,
  Option,
  Predicate,
  pipe,
  Ref,
  Schema,
  Struct,
} from 'effect'
import { Model } from 'effect/schema'
import { TestClock } from 'effect/testing'

import { LlmUsagePurpose } from '@app-template/application/usage/model'
import { recordBilledOwners } from '@app-template/application/usage/testing'
import { SchemaCodec } from '@app-template/packages/schema'
import { assertSchemaEquals, encodeRow, recordLogs } from '@app-template/packages/testing'

import type { ChatEntitySet } from '#chat/data/chat.entity'
import type { RunEntitySelectWhere, RunEntitySet, RunEntityWhere } from '#chat/data/run.entity'
import { Chat } from '#chat/domain/chat.model'
import { Message } from '#chat/domain/message.model'
import { Run, RunNotFoundError, RunStartedError } from '#chat/domain/run.model'
import { RunId } from '#chat/domain/run.util'
import { ReplyChatService } from '#chat/services/reply-chat.service'
import {
  answeredBy,
  assistantMessageAt,
  assistantOverloaded,
  buildRunAt,
  chat,
  chatId,
  firstMessage,
  owner,
  queuedRun,
  runUsage,
  sureReply as sure,
  userMessageAt,
} from '#testing/chat/chat.test-fixture'
import { type ChatRepositoryMocks, layerChatTest, Transaction } from '#testing/chat/chat.test-layer'
import { holdCall, interruptWhileHeld } from '#testing/chat/chat.test-util'
import { recordChatAssistant } from '#testing/chat/chat-assistant.test-fake'
import {
  recordChatWrites,
  recordMessageWrites,
  recordRunWrites,
} from '#testing/chat/chat-repository.test-fake'

const at = (millis: number) => DateTime.makeUnsafe(millis)

const whatIsThis = userMessageAt(1, 'What is this?')
const aPhoto = assistantMessageAt(2, 'A photo.')
const andAgain = userMessageAt(3, 'And again?')
const andNow = userMessageAt(4, 'And now?')

/** The queued Run of `andNow`, the history's last message. */
const lastRun = new Run({
  id: queuedRun.id,
  chatId,
  userId: owner,
  userMessageId: andNow.id,
  createdAt: andNow.createdAt,
  updatedAt: andNow.createdAt,
})

const generating = buildRunAt('generating')

/** The Run a retry queues for `queuedRun`'s message once `queuedRun` failed. */
const retried = new Run({ ...queuedRun, id: RunId.make('0192d4e0-7b3a-7c00-8000-000000000032') })

/**
 * The repositories a reply reads, each write kept: its Run read through `runs`, finding
 * `queuedRun` unless a case gives the read, and `asked`, `chat` unless a case gives one, holding
 * `history`.
 */
function replyRepositories({
  runs = { selectOne: encodeRow(Run)(queuedRun) },
  history = [firstMessage],
  asked = chat,
}: {
  readonly runs?: Parameters<typeof recordRunWrites>[0]
  readonly history?: ReadonlyArray<Message>
  readonly asked?: Chat
} = {}) {
  const runWrites = recordRunWrites(runs)
  const chatWrites = recordChatWrites({ selectOne: encodeRow(Chat)(asked) })
  const messageWrites = recordMessageWrites({
    selectMany: () => Effect.forEach(history, (message) => SchemaCodec.encode(Message)(message)),
  })
  return {
    runs: runWrites,
    chats: chatWrites,
    messages: messageWrites,
    mocks: { runs: runWrites.mock, chats: chatWrites.mock, messages: messageWrites.mock },
  }
}

/**
 * `runs`' Run writes as their guard meets a rival writer: each passes until the rival `settles`
 * the Run, then dies, as a write under a status the Run has left does.
 */
function rivalWriter(runs: ReturnType<typeof recordRunWrites>) {
  const settled = Ref.makeUnsafe(false)
  return {
    settles: Ref.set(settled, true),
    runs: {
      ...runs.mock,
      update: (set: RunEntitySet, where: RunEntityWhere) =>
        Ref.get(settled).pipe(
          Effect.flatMap((isSettled) =>
            isSettled ? Effect.die('a rival settled the Run') : runs.mock.update(set, where),
          ),
        ),
    },
  }
}

/** Each Run write of `updates` as the status its guard read, then the status it writes. */
const runMoves = (updates: Effect.Success<ReturnType<typeof recordRunWrites>['updates']>) =>
  Arr.map(updates, ({ set, where }) => `${String(where.status)} → ${set.status}`)

/** The last Run write of `updates`: its move, and its failure when it fails the Run. */
const lastRunWrite = (updates: Effect.Success<ReturnType<typeof recordRunWrites>['updates']>) =>
  pipe(
    Arr.zip(runMoves(updates), updates),
    Arr.last,
    Option.map(([move, { set }]) => ({ move, cause: set.failure?.cause })),
    Option.getOrThrow,
  )

/** What the event of `run` names: its user message, chat and user. */
const eventOf = (run: Run) => Struct.pick(run, ['userMessageId', 'chatId', 'userId'])

const reply = Effect.gen(function* () {
  const replies = yield* ReplyChatService
  return yield* replies.reply(eventOf(queuedRun))
})

describe('ReplyChatService', () => {
  it.effect(
    "reply moves the Run to generating, then writes the assistant's message and done with the reply's usage",
    () => {
      const held = holdCall()
      const slowReply = held.hold.pipe(Effect.andThen(Effect.sleep('1 second')), Effect.as(sure))
      const assistant = recordChatAssistant({ reply: slowReply })
      const { logs, layer: logger } = recordLogs()
      const repositories = replyRepositories()
      return Effect.gen(function* () {
        const running = yield* Effect.forkChild(reply)
        yield* held.reached
        const asked = runMoves(yield* repositories.runs.updates)
        yield* held.release
        yield* TestClock.adjust('500 millis')
        const halfway = runMoves(yield* repositories.runs.updates)
        yield* TestClock.adjust('500 millis')
        yield* Fiber.join(running)

        const generatingMoves = ['queued → generating']
        assert.deepStrictEqual(asked, generatingMoves)
        assert.deepStrictEqual(halfway, generatingMoves)
        const inserts = yield* repositories.messages.inserts
        const stored = yield* SchemaCodec.decode(Schema.Array(Message.insert))(inserts).pipe(
          Effect.head,
        )
        const message = new Message({
          author: 'assistant',
          id: stored.id,
          chatId,
          userId: owner,
          text: 'Sure.',
          createdAt: at(1000),
        })
        assert.deepStrictEqual(inserts, [
          // An explicit time enters the insert variant marked as an override of its default.
          yield* SchemaCodec.encode(Message.insert)({
            ...message,
            createdAt: Model.Override(message.createdAt),
          }),
        ])
        const done = new Run({
          ...queuedRun,
          status: 'done',
          updatedAt: at(1000),
          assistantMessageId: Option.some(message.id),
          usage: Option.some(runUsage),
        })
        assert.deepStrictEqual((yield* repositories.runs.updates).at(-1), {
          // An explicit time enters the update variant marked as an override of its default.
          set: yield* SchemaCodec.encode(Run.update)({
            ...done,
            updatedAt: Model.Override(done.updatedAt),
          }),
          where: { id: queuedRun.id, status: 'generating' },
        })
        assert.deepStrictEqual(yield* repositories.chats.updates, [])
        assert.deepStrictEqual(logs, [])
      }).pipe(
        Effect.provide([
          layerChatTest(repositories.mocks, {
            assistant: assistant.layer,
            meter: recordBilledOwners().layer,
          }),
          logger,
        ]),
      )
    },
  )

  it.effect('reply dies with the assistant and fails the Run it started', () => {
    const assistant = recordChatAssistant({ reply: Effect.die('provider exploded') })
    const repositories = replyRepositories()
    return Effect.gen(function* () {
      const exit = yield* reply.pipe(Effect.exit)

      const updates = yield* repositories.runs.updates
      assert.isTrue(Exit.hasDies(exit))
      assert.deepStrictEqual(runMoves(updates), ['queued → generating', 'generating → failed'])
      assert.include(lastRunWrite(updates).cause, 'provider exploded')
    }).pipe(
      Effect.provide(
        layerChatTest(repositories.mocks, {
          assistant: assistant.layer,
          meter: recordBilledOwners().layer,
        }),
      ),
    )
  })

  it.effect('reply interrupted while the assistant answers fails the Run it started', () => {
    const held = holdCall()
    const assistant = recordChatAssistant({ reply: held.hold.pipe(Effect.as(sure)) })
    const repositories = replyRepositories()
    return Effect.gen(function* () {
      const running = yield* Effect.forkChild(reply)
      yield* held.reached
      yield* Fiber.interrupt(running)

      assert.strictEqual(lastRunWrite(yield* repositories.runs.updates).move, 'generating → failed')
    }).pipe(
      Effect.provide(
        layerChatTest(repositories.mocks, {
          assistant: assistant.layer,
          meter: recordBilledOwners().layer,
        }),
      ),
    )
  })

  it.effect('reply interrupted while it reads its Run still starts it, then fails it', () => {
    const held = holdCall()
    const repositories = replyRepositories({
      runs: { selectOne: () => held.hold.pipe(Effect.andThen(encodeRow(Run)(queuedRun)())) },
    })
    return Effect.gen(function* () {
      yield* interruptWhileHeld(held, reply)

      assert.deepStrictEqual(runMoves(yield* repositories.runs.updates), [
        'queued → generating',
        'generating → failed',
      ])
    }).pipe(
      Effect.provide(
        layerChatTest(repositories.mocks, {
          assistant: recordChatAssistant({ reply: Effect.succeed(sure) }).layer,
        }),
      ),
    )
  })

  it.effect('reply interrupted while its end is written still ends its Run done', () => {
    const held = holdCall()
    const repositories = replyRepositories()
    // The reply's write waits here, inside the transaction that ends the Run.
    const messages = { ...repositories.mocks.messages, insert: () => held.hold }
    return Effect.gen(function* () {
      yield* interruptWhileHeld(held, reply)

      assert.deepStrictEqual(runMoves(yield* repositories.runs.updates), [
        'queued → generating',
        'generating → done',
      ])
    }).pipe(
      Effect.provide(
        layerChatTest(
          { ...repositories.mocks, messages },
          {
            assistant: recordChatAssistant({ reply: Effect.succeed(sure) }).layer,
            meter: recordBilledOwners().layer,
          },
        ),
      ),
    )
  })

  it.effect(
    'reply of a generating Run fails RunStartedError, failing the Run as its worker stopped, unasked',
    () => {
      const assistant = recordChatAssistant({ reply: Effect.succeed(sure) })
      const repositories = replyRepositories({ runs: { selectOne: encodeRow(Run)(generating) } })
      return Effect.gen(function* () {
        const error = yield* reply.pipe(Effect.flip)

        const updates = yield* repositories.runs.updates
        assert.instanceOf(error, RunStartedError)
        assert.deepStrictEqual(Struct.pick(error, ['id']), { id: generating.id })
        assert.deepStrictEqual(runMoves(updates), ['generating → failed'])
        assert.match(
          lastRunWrite(updates).cause ?? '',
          new RegExp(
            `^RunStartedError: Run ${generating.id} was started by a worker that stopped before it ended(\n|$)`,
          ),
        )
        assertEquals(yield* assistant.contexts, [])
      }).pipe(Effect.provide(layerChatTest(repositories.mocks, { assistant: assistant.layer })))
    },
  )

  it.effect(
    'reply whose chat the store finds none of dies, failing the Run it started with ChatNotFoundError',
    () => {
      const assistant = recordChatAssistant({ reply: Effect.succeed(sure) })
      const repositories = replyRepositories()
      return Effect.gen(function* () {
        const exit = yield* reply.pipe(Effect.exit)

        const updates = yield* repositories.runs.updates
        assert.isTrue(Exit.hasDies(exit))
        assert.deepStrictEqual(runMoves(updates), ['queued → generating', 'generating → failed'])
        assert.match(
          lastRunWrite(updates).cause ?? '',
          new RegExp(`^ChatNotFoundError: no chat ${chatId} of the user(\\n|$)`),
        )
        assertEquals(yield* assistant.contexts, [])
      }).pipe(
        Effect.provide(
          layerChatTest(
            { ...repositories.mocks, chats: { selectOne: () => Effect.succeedNone } },
            { assistant: assistant.layer },
          ),
        ),
      )
    },
  )

  it.effect(
    "reply whose prompt and text pass 0.8 of the assistant's tokens limit compacts the context before it stores the reply and ends its Run",
    () => {
      // 135 tokens of a limit of 150: the context is cut to a third of its 500 characters.
      const assistant = recordChatAssistant({
        reply: Effect.succeed(sure),
        summary: Effect.succeed('A summary.'),
      })
      const long = userMessageAt(1, 'x'.repeat(300))
      const longReply = answeredBy(assistantMessageAt(2, 'x'.repeat(100)))
      const short = userMessageAt(3, 'x'.repeat(100))
      const repositories = replyRepositories({ history: [long, longReply, short] })
      return Effect.gen(function* () {
        const replies = yield* ReplyChatService
        yield* replies.reply(eventOf(queuedRun))

        assert.deepStrictEqual(
          Arr.map(yield* repositories.chats.updates, ({ set }) => set.context),
          [{ compacted: 'A summary.', headMessageId: short.id }],
        )
        assertEquals(yield* assistant.summarised, [[long, longReply]])
        assert.deepStrictEqual(runMoves(yield* repositories.runs.updates), [
          'queued → generating',
          'generating → done',
        ])
        assert.lengthOf(yield* repositories.messages.inserts, 1)
      }).pipe(
        Effect.provide(
          layerChatTest(repositories.mocks, {
            assistant: assistant.layer,
            meter: recordBilledOwners().layer,
            chatContextTokensLimit: 150,
          }),
        ),
      )
    },
  )

  it.effect(
    "reply opens one transaction once the assistant has answered and summarised, and closes it with the cut, the reply and its Run's end written",
    () => {
      const assistant = recordChatAssistant({
        reply: Effect.succeed(sure),
        summary: Effect.succeed('A summary.'),
      })
      const repositories = replyRepositories({
        history: [
          userMessageAt(1, 'x'.repeat(300)),
          answeredBy(assistantMessageAt(2, 'x'.repeat(100))),
          userMessageAt(3, 'x'.repeat(100)),
        ],
      })
      const counted: Array<Record<string, number>> = []
      const count = Effect.gen(function* () {
        const answers = (yield* assistant.contexts).length
        const summaries = (yield* assistant.summarised).length
        const chatWrites = (yield* repositories.chats.updates).length
        const messageWrites = (yield* repositories.messages.inserts).length
        counted.push({ answers, summaries, chatWrites, messageWrites })
      })
      return Effect.gen(function* () {
        const replies = yield* ReplyChatService
        yield* replies.reply(eventOf(queuedRun))

        assert.deepStrictEqual(counted, [
          { answers: 1, summaries: 1, chatWrites: 0, messageWrites: 0 }, // at the transaction's open
          { answers: 1, summaries: 1, chatWrites: 1, messageWrites: 1 }, // at its close
        ])
        assert.deepStrictEqual(runMoves(yield* repositories.runs.updates), [
          'queued → generating',
          'generating → done',
        ])
      }).pipe(
        Effect.provide(
          layerChatTest(repositories.mocks, {
            assistant: assistant.layer,
            meter: recordBilledOwners().layer,
            chatContextTokensLimit: 150,
            transaction: Transaction.layerTestAround(count),
          }),
        ),
      )
    },
  )

  it.effect(
    'reply whose Run was settled while the assistant summarised dies in the transaction that holds the cut and the reply, failing no Run',
    () => {
      const repositories = replyRepositories({
        history: [
          userMessageAt(1, 'x'.repeat(300)),
          answeredBy(assistantMessageAt(2, 'x'.repeat(100))),
          userMessageAt(3, 'x'.repeat(100)),
        ],
      })
      const rival = rivalWriter(repositories.runs)
      const assistant = recordChatAssistant({
        reply: Effect.succeed(sure),
        summary: rival.settles.pipe(Effect.as('A summary.')),
      })
      // Counted at the transaction's open, and at its close once its writes all succeed.
      const counted: Array<Record<string, number>> = []
      const count = Effect.gen(function* () {
        const chatWrites = (yield* repositories.chats.updates).length
        const messageWrites = (yield* repositories.messages.inserts).length
        counted.push({ chatWrites, messageWrites })
      })
      return Effect.gen(function* () {
        const exit = yield* reply.pipe(Effect.exit)

        assert.isTrue(Exit.hasDies(exit))
        assert.deepStrictEqual(counted, [{ chatWrites: 0, messageWrites: 0 }])
        assert.lengthOf(yield* repositories.chats.updates, 1)
        assert.lengthOf(yield* repositories.messages.inserts, 1)
        assert.deepStrictEqual(runMoves(yield* repositories.runs.updates), ['queued → generating'])
      }).pipe(
        Effect.provide(
          layerChatTest(
            { ...repositories.mocks, runs: rival.runs },
            {
              assistant: assistant.layer,
              meter: recordBilledOwners().layer,
              chatContextTokensLimit: 150,
              transaction: Transaction.layerTestAround(count),
            },
          ),
        ),
      )
    },
  )

  it.effect(
    'reply whose summary fails, asked with the summary the context had, fails its Run with the failure and stores no reply',
    () => {
      const long = userMessageAt(1, 'x'.repeat(300))
      const longReply = answeredBy(assistantMessageAt(2, 'x'.repeat(100)))
      const assistant = recordChatAssistant({
        reply: Effect.succeed(sure),
        summary: Effect.fail(assistantOverloaded),
      })
      const repositories = replyRepositories({
        history: [long, longReply, userMessageAt(3, 'x'.repeat(100))],
        asked: new Chat({
          ...chat,
          context: Option.some({ compacted: 'Before.', headMessageId: long.id }),
        }),
      })
      return Effect.gen(function* () {
        const replies = yield* ReplyChatService
        const error = yield* replies.reply(eventOf(queuedRun)).pipe(Effect.flip)

        const updates = yield* repositories.runs.updates
        assert.strictEqual(error, assistantOverloaded)
        assert.deepStrictEqual(yield* assistant.summarised, [
          [
            {
              author: 'user',
              text: 'Earlier messages of this conversation are not shown to you. A summary of them:\n\nBefore.',
            },
            long,
            longReply,
          ],
        ])
        assert.deepStrictEqual(yield* repositories.chats.updates, [])
        assert.deepStrictEqual(yield* repositories.messages.inserts, [])
        assert.strictEqual(lastRunWrite(updates).move, 'generating → failed')
        assert.include(lastRunWrite(updates).cause, assistantOverloaded.message)
      }).pipe(
        Effect.provide(
          layerChatTest(repositories.mocks, {
            assistant: assistant.layer,
            meter: recordBilledOwners().layer,
            chatContextTokensLimit: 150,
          }),
        ),
      )
    },
  )

  it.effect('reply whose summary dies fails its Run and stores no reply', () => {
    const assistant = recordChatAssistant({
      reply: Effect.succeed(sure),
      summary: Effect.die('provider exploded'),
    })
    const repositories = replyRepositories({
      history: [
        userMessageAt(1, 'x'.repeat(300)),
        answeredBy(assistantMessageAt(2, 'x'.repeat(100))),
        userMessageAt(3, 'x'.repeat(100)),
      ],
    })
    return Effect.gen(function* () {
      const replies = yield* ReplyChatService
      const exit = yield* replies.reply(eventOf(queuedRun)).pipe(Effect.exit)

      assert.isTrue(Exit.hasDies(exit))
      assert.deepStrictEqual(runMoves(yield* repositories.runs.updates), [
        'queued → generating',
        'generating → failed',
      ])
      assert.deepStrictEqual(yield* repositories.chats.updates, [])
      assert.deepStrictEqual(yield* repositories.messages.inserts, [])
    }).pipe(
      Effect.provide(
        layerChatTest(repositories.mocks, {
          assistant: assistant.layer,
          meter: recordBilledOwners().layer,
          chatContextTokensLimit: 150,
        }),
      ),
    )
  })

  it.effect(
    "reply after a cut prompts with the summary and the chat's messages from the start it stored",
    () => {
      const assistant = recordChatAssistant({
        reply: Effect.succeed(sure),
        summary: Effect.succeed('A summary.'),
      })
      const short = answeredBy(userMessageAt(3, 'x'.repeat(100)))
      const history = [
        userMessageAt(1, 'x'.repeat(300)),
        assistantMessageAt(2, 'x'.repeat(100)),
        short,
      ]
      // The store's chat and messages: a chat write is kept, and a read bounded by an id holds to it.
      let written: Partial<ChatEntitySet> = {}
      const store: ChatRepositoryMocks = {
        runs: recordRunWrites({ selectOne: encodeRow(Run)(queuedRun) }).mock,
        chats: {
          selectOne: () =>
            SchemaCodec.encode(Chat)(chat).pipe(
              Effect.map((row) => Option.some({ ...row, ...written })),
            ),
          update: (set) =>
            Effect.sync(() => {
              written = set
            }),
        },
        messages: {
          selectMany: ({ id }) =>
            pipe(
              history,
              Arr.filter((message) =>
                Predicate.hasProperty(id, 'gte') ? message.id >= String(id.gte) : true,
              ),
              Effect.forEach((message) => SchemaCodec.encode(Message)(message)),
            ),
          insert: () => Effect.void,
        },
      }
      return Effect.gen(function* () {
        const replies = yield* ReplyChatService
        yield* replies.reply(eventOf(queuedRun))

        yield* replies.reply(eventOf(queuedRun))

        assert.deepStrictEqual(yield* assistant.contexts, [
          history,
          [
            {
              author: 'user',
              text: 'Earlier messages of this conversation are not shown to you. A summary of them:\n\nA summary.',
            },
            short,
          ],
        ])
      }).pipe(
        Effect.provide(
          layerChatTest(store, {
            assistant: assistant.layer,
            meter: recordBilledOwners().layer,
            chatContextTokensLimit: 150,
          }),
        ),
      )
    },
  )

  it.effect("reply prompts with the chat's messages in order, billed to the Run's user", () => {
    const assistant = recordChatAssistant({ reply: Effect.succeed(sure) })
    const meter = recordBilledOwners()
    const repositories = replyRepositories({
      runs: { selectOne: encodeRow(Run)(lastRun) },
      history: [whatIsThis, aPhoto, andAgain, andNow],
    })
    return Effect.gen(function* () {
      const replies = yield* ReplyChatService
      yield* replies.reply(eventOf(lastRun))

      assertEquals(yield* assistant.contexts, [[whatIsThis, aPhoto, andAgain, andNow]])
      assertEquals(yield* meter.billed, [
        { owner: { userId: owner, purpose: LlmUsagePurpose.make('reply') }, answer: sure },
      ])
    }).pipe(
      Effect.provide(
        layerChatTest(repositories.mocks, { assistant: assistant.layer, meter: meter.layer }),
      ),
    )
  })

  it.effect(
    'reply dies on a done write to a Run settled meanwhile, failing no Run and taking its message back',
    () => {
      const held = holdCall()
      const assistant = recordChatAssistant({ reply: held.hold.pipe(Effect.as(sure)) })
      const { logs, layer: logger } = recordLogs()
      const repositories = replyRepositories()
      const rival = rivalWriter(repositories.runs)
      return Effect.gen(function* () {
        const running = yield* reply.pipe(Effect.exit, Effect.forkChild)
        yield* held.reached
        yield* rival.settles
        yield* held.release
        const exit = yield* Fiber.join(running)

        assert.isTrue(Exit.hasDies(exit))
        assert.deepStrictEqual(runMoves(yield* repositories.runs.updates), ['queued → generating'])
        assert.deepStrictEqual(logs, [])
      }).pipe(
        Effect.provide([
          layerChatTest(
            { ...repositories.mocks, runs: rival.runs },
            { assistant: assistant.layer, meter: recordBilledOwners().layer },
          ),
          logger,
        ]),
      )
    },
  )

  it.effect(
    "reply losing its generating write to a rival delivery dies, leaving the rival's Run to it",
    () => {
      const assistant = recordChatAssistant({ reply: Effect.succeed(sure) })
      const repositories = replyRepositories()
      return Effect.gen(function* () {
        const exit = yield* reply.pipe(Effect.exit)

        assert.isTrue(Exit.hasDies(exit))
        assertEquals(yield* assistant.contexts, [])
      }).pipe(
        Effect.provide(
          layerChatTest(
            {
              ...repositories.mocks,
              // The rival started the Run right after this reply read it queued.
              runs: {
                ...repositories.runs.mock,
                update: () => Effect.die('a rival started the Run'),
              },
            },
            { assistant: assistant.layer },
          ),
        ),
      )
    },
  )

  it.effect(
    "a failed Run's event delivered again after its retry starts the retry's Run, whose own event then fails it as started",
    () => {
      const held = holdCall()
      const assistant = recordChatAssistant({ reply: held.hold.pipe(Effect.as(sure)) })
      // The Run the message's event finds: the retry's, queued until the first delivery starts it.
      const found = Ref.makeUnsafe(retried)
      const repositories = replyRepositories({
        runs: {
          selectOne: () => Ref.get(found).pipe(Effect.flatMap((run) => encodeRow(Run)(run)())),
        },
      })
      // The retry's own delivery, which fails the Run the first one started.
      const own = rivalWriter(repositories.runs)
      return Effect.gen(function* () {
        const replies = yield* ReplyChatService

        const again = yield* replies.reply(eventOf(queuedRun)).pipe(Effect.exit, Effect.forkChild)
        yield* held.reached
        yield* Ref.set(found, new Run({ ...retried, status: 'generating' }))
        const ownError = yield* replies.reply(eventOf(retried)).pipe(Effect.flip)
        yield* own.settles
        yield* held.release
        const againExit = yield* Fiber.join(again)

        const updates = yield* repositories.runs.updates
        assert.instanceOf(ownError, RunStartedError)
        assert.deepStrictEqual(Struct.pick(ownError, ['id']), { id: retried.id })
        assert.isTrue(Exit.hasDies(againExit))
        assert.deepStrictEqual(
          Arr.map(updates, ({ set, where }) => [
            where.id,
            `${String(where.status)} → ${set.status}`,
          ]),
          [
            [retried.id, 'queued → generating'],
            [retried.id, 'generating → failed'],
          ],
        )
        assert.match(
          lastRunWrite(updates).cause ?? '',
          new RegExp(
            `^RunStartedError: Run ${retried.id} was started by a worker that stopped before it ended(\n|$)`,
          ),
        )
      }).pipe(
        Effect.provide(
          layerChatTest(
            { ...repositories.mocks, runs: own.runs },
            { assistant: assistant.layer, meter: recordBilledOwners().layer },
          ),
        ),
      )
    },
  )

  it.effect('a reply that dies once its Run was failed elsewhere fails no Run', () => {
    const held = holdCall()
    const assistant = recordChatAssistant({
      reply: held.hold.pipe(Effect.andThen(Effect.die('provider exploded'))),
    })
    const repositories = replyRepositories()
    const rival = rivalWriter(repositories.runs)
    return Effect.gen(function* () {
      const running = yield* reply.pipe(Effect.exit, Effect.forkChild)
      yield* held.reached
      yield* rival.settles
      yield* held.release
      const exit = yield* Fiber.join(running)

      assert.isTrue(Exit.hasDies(exit))
      assert.deepStrictEqual(runMoves(yield* repositories.runs.updates), ['queued → generating'])
    }).pipe(
      Effect.provide(
        layerChatTest(
          { ...repositories.mocks, runs: rival.runs },
          { assistant: assistant.layer, meter: recordBilledOwners().layer },
        ),
      ),
    )
  })

  it.effect(
    "reply of a message with no active Run in the event's chat of its user fails RunNotFoundError, writing nothing and asking no assistant",
    () => {
      const assistant = recordChatAssistant({ reply: Effect.succeed(sure) })
      const reads = Ref.makeUnsafe<ReadonlyArray<RunEntitySelectWhere>>([])
      const repositories = replyRepositories({
        runs: {
          selectOne: (where) =>
            Ref.update(reads, (all) => Arr.append(all, where)).pipe(Effect.as(Option.none())),
        },
      })
      return Effect.gen(function* () {
        const error = yield* reply.pipe(Effect.flip)

        assertSchemaEquals(
          RunNotFoundError,
          error,
          new RunNotFoundError({ where: { userMessageId: queuedRun.userMessageId } }),
        )
        assert.deepStrictEqual(yield* Ref.get(reads), [
          { ...eventOf(queuedRun), status: { in: ['queued', 'generating'] } },
        ])
        assert.deepStrictEqual(yield* repositories.runs.updates, [])
        assert.deepStrictEqual(yield* repositories.chats.updates, [])
        assert.deepStrictEqual(yield* repositories.messages.inserts, [])
        assertEquals(yield* assistant.contexts, [])
      }).pipe(Effect.provide(layerChatTest(repositories.mocks, { assistant: assistant.layer })))
    },
  )
})
