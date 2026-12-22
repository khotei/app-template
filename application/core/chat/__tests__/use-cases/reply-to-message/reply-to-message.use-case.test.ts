import { assert, describe, it } from '@effect/vitest'
import {
  Array as Arr,
  Cause,
  DateTime,
  Effect,
  Exit,
  Fiber,
  Option,
  pipe,
  Predicate,
  Ref,
  Schema,
  Struct,
} from 'effect'
import { Model } from 'effect/schema'
import { TestClock } from 'effect/testing'

import { LlmUsagePurpose } from '@app-template/application/usage/domain'
import { recordBilledOwners } from '@app-template/application/usage/testing'
import { SchemaCodec } from '@app-template/packages/schema'
import { assertSchemaEquals, encodeRow, epoch, recordLogs } from '@app-template/packages/testing'

import { Chat, ChatNotFoundError } from '#chat/domain/chat/chat.model'
import { AssistantMessage, Message } from '#chat/domain/message/message.model'
import {
  CompletedRun,
  QueuedRun,
  Run,
  RunNotFoundError,
  RunStartedError,
  StartedRun,
} from '#chat/domain/run/run.model'
import { RunId } from '#chat/domain/run/run.util'
import type { ChatEntitySet } from '#chat/infra/data/chat.repository'
import type {
  RunEntitySelectWhere,
  RunEntitySet,
  RunEntityWhere,
} from '#chat/infra/data/run.repository'
import { ReplyToMessageUseCase } from '#chat/use-cases/reply-to-message/reply-to-message.use-case'
import { recordChatAssistant } from '#testing/chat/chat-assistant.test-fake'
import {
  recordChatWrites,
  recordMessageWrites,
  recordRunWrites,
} from '#testing/chat/chat-repository.test-fake'
import {
  answeredBy,
  assistantMessageAt,
  assistantOverloaded,
  chat,
  chatId,
  firstMessage,
  owner,
  queuedRun,
  runUsage,
  startedRun,
  sureReply as sure,
  userMessageAt,
} from '#testing/chat/chat.test-fixture'
import {
  type ChatRepositoryMocks,
  DbTransaction,
  layerChatTest,
} from '#testing/chat/chat.test-layer'
import { holdCall, interruptWhileHeld, runMoves } from '#testing/chat/chat.test-util'

const at = (millis: number) => DateTime.makeUnsafe(millis)

/** The defect the assistant's double dies with. */
const providerExploded = 'provider exploded'

/** The defect a guarded Run write dies with once a rival moved the Run. */
const rivalMoved = 'a rival moved the Run'

const whatIsThis = userMessageAt(1, 'What is this?')
const aPhoto = assistantMessageAt(2, 'A photo.')
const andAgain = userMessageAt(3, 'And again?')
const andNow = userMessageAt(4, 'And now?')

// 135 tokens over 500 characters, under a limit of 150: a cut keeps a third, the last message.
const long = userMessageAt(1, 'x'.repeat(300))
const longReply = assistantMessageAt(2, 'x'.repeat(100))
const short = userMessageAt(3, 'x'.repeat(100))

/** The queued Run of `andNow`, the history's last message. */
const lastRun = new QueuedRun({
  ...queuedRun,
  createdAt: andNow.createdAt,
  updatedAt: andNow.createdAt,
  userMessageId: andNow.id,
})

/** The Run a retry queues for `queuedRun`'s message once `queuedRun` failed. */
const retried = new QueuedRun({
  ...queuedRun,
  id: RunId.make('0192d4e0-7b3a-7c00-8000-000000000032'),
})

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
    chats: chatWrites,
    messages: messageWrites,
    mocks: { chats: chatWrites.mock, messages: messageWrites.mock, runs: runWrites.mock },
    runs: runWrites,
  }
}

/**
 * A scripted double of `runs`' Run writes as their guard meets a rival writer: each passes until
 * the rival `settles` the Run, then dies with `rivalMoved`, as a write under a status the Run has
 * left does.
 */
function rivalWriter(runs: ReturnType<typeof recordRunWrites>) {
  const settled = Ref.makeUnsafe(false)
  return {
    runs: {
      ...runs.mock,
      update: (set: RunEntitySet, where: RunEntityWhere) =>
        Ref.get(settled).pipe(
          Effect.flatMap((isSettled) =>
            isSettled ? Effect.die(rivalMoved) : runs.mock.update(set, where),
          ),
        ),
    },
    settles: Ref.set(settled, true),
  }
}

/** A helper: the defects `exit` died with, in the order its cause holds them. */
const defectsOf = (exit: Exit.Exit<unknown, unknown>) =>
  pipe(
    Exit.getCause(exit),
    Option.match({
      onNone: () => [],
      onSome: (cause) => Arr.filter(cause.reasons, (reason) => Cause.isDieReason(reason)),
    }),
    Arr.map((reason) => reason.defect),
  )

/** What the event of `run` names: its user message, chat and user. */
const eventOf = (run: Run) => Struct.pick(run, ['userMessageId', 'chatId', 'userId'])

const reply = Effect.gen(function* () {
  const replies = yield* ReplyToMessageUseCase
  return yield* replies.reply(eventOf(queuedRun))
})

describe('ReplyToMessageUseCase', () => {
  describe('reply', () => {
    it.effect.fails(
      "moves the Run to started, then writes the assistant's message and completed with the reply's usage",
      () => {
        const held = holdCall()
        const slowReply = held.hold.pipe(Effect.andThen(Effect.sleep('1 second')), Effect.as(sure))
        const assistant = recordChatAssistant({ reply: slowReply })
        const { logs, layer: logger } = recordLogs()
        const repositories = replyRepositories()
        return Effect.gen(function* () {
          const running = yield* Effect.forkChild(reply)
          yield* held.reached
          const asked = yield* repositories.runs.updates
          yield* held.release
          yield* TestClock.adjust('500 millis')
          const halfway = runMoves(yield* repositories.runs.updates)
          yield* TestClock.adjust('500 millis')
          yield* Fiber.join(running)

          assert.deepStrictEqual(runMoves(asked), ['queued → started'])
          assert.deepStrictEqual(
            Arr.map(asked, ({ where }) => where),
            [{ id: queuedRun.id, status: 'queued' }],
          )
          assert.deepStrictEqual(halfway, ['queued → started'])
          const inserts = yield* repositories.messages.inserts
          const stored = yield* SchemaCodec.decode(Schema.Array(Message.insert))(inserts).pipe(
            Effect.head,
          )
          assert.deepStrictEqual(inserts, [
            // An explicit time enters the insert variant marked as an override of its default.
            yield* SchemaCodec.encode(AssistantMessage.insert)({
              author: 'assistant',
              chatId,
              createdAt: Model.Override(at(1000)),
              id: stored.id,
              text: 'Sure.',
              userId: owner,
            }),
          ])
          const completed = new CompletedRun({
            ...queuedRun,
            assistantMessageId: stored.id,
            status: 'completed',
            updatedAt: at(1000),
            usage: runUsage,
          })
          assert.deepStrictEqual((yield* repositories.runs.updates).at(-1), {
            // An explicit time enters the update variant marked as an override of its default.
            set: yield* SchemaCodec.encode(CompletedRun.update)({
              ...completed,
              updatedAt: Model.Override(completed.updatedAt),
            }),
            where: { id: queuedRun.id, status: 'started' },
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

    it.effect.fails('dies with the assistant and fails the Run it started', () => {
      const assistant = recordChatAssistant({ reply: Effect.die(providerExploded) })
      const repositories = replyRepositories()
      return Effect.gen(function* () {
        const exit = yield* reply.pipe(Effect.exit)

        const updates = yield* repositories.runs.updates
        assert.deepStrictEqual(defectsOf(exit), [providerExploded])
        assert.deepStrictEqual(runMoves(updates), ['queued → started', 'started → failed'])
        assert.include(
          pipe(updates, Arr.last, Option.getOrThrow).set.failure?.cause,
          providerExploded,
        )
      }).pipe(
        Effect.provide(
          layerChatTest(repositories.mocks, {
            assistant: assistant.layer,
            meter: recordBilledOwners().layer,
          }),
        ),
      )
    })

    it.effect.fails('interrupted while the assistant answers fails the Run it started', () => {
      const held = holdCall()
      const assistant = recordChatAssistant({ reply: held.hold.pipe(Effect.as(sure)) })
      const repositories = replyRepositories()
      return Effect.gen(function* () {
        const running = yield* Effect.forkChild(reply)
        yield* held.reached
        yield* Fiber.interrupt(running)

        assert.strictEqual(
          pipe(yield* repositories.runs.updates, runMoves, Arr.last, Option.getOrThrow),
          'started → failed',
        )
      }).pipe(
        Effect.provide(
          layerChatTest(repositories.mocks, {
            assistant: assistant.layer,
            meter: recordBilledOwners().layer,
          }),
        ),
      )
    })

    it.effect.fails('interrupted while it reads its Run still starts it, then fails it', () => {
      const held = holdCall()
      const repositories = replyRepositories({
        runs: { selectOne: () => held.hold.pipe(Effect.andThen(encodeRow(Run)(queuedRun)())) },
      })
      return Effect.gen(function* () {
        yield* interruptWhileHeld(held, reply)

        assert.deepStrictEqual(runMoves(yield* repositories.runs.updates), [
          'queued → started',
          'started → failed',
        ])
      }).pipe(
        Effect.provide(
          layerChatTest(repositories.mocks, {
            assistant: recordChatAssistant({ reply: Effect.succeed(sure) }).layer,
          }),
        ),
      )
    })

    it.effect.fails('interrupted while its end is written still ends its Run completed', () => {
      const held = holdCall()
      const repositories = replyRepositories()
      // The reply's write waits here, inside the transaction that ends the Run.
      const messages = { ...repositories.mocks.messages, insert: () => held.hold }
      return Effect.gen(function* () {
        yield* interruptWhileHeld(held, reply)

        assert.deepStrictEqual(runMoves(yield* repositories.runs.updates), [
          'queued → started',
          'started → completed',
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

    it.effect.fails('of a Run some worker started asks no assistant', () => {
      const assistant = recordChatAssistant({ reply: Effect.succeed(sure) })
      const repositories = replyRepositories({ runs: { selectOne: encodeRow(Run)(startedRun) } })
      return Effect.gen(function* () {
        yield* reply.pipe(Effect.flip)

        assert.deepStrictEqual(yield* assistant.contexts, [])
      }).pipe(Effect.provide(layerChatTest(repositories.mocks, { assistant: assistant.layer })))
    })

    it.effect.fails(
      'of a Run some worker started fails RunStartedError, failing the Run with its full text as its worker stopped',
      () => {
        const repositories = replyRepositories({ runs: { selectOne: encodeRow(Run)(startedRun) } })
        return Effect.gen(function* () {
          const error = yield* reply.pipe(Effect.flip)

          const updates = yield* repositories.runs.updates
          assert.instanceOf(error, RunStartedError)
          assert.deepStrictEqual(Struct.pick(error, ['id']), { id: startedRun.id })
          assert.deepStrictEqual(runMoves(updates), ['started → failed'])
          assert.deepStrictEqual(
            Arr.map(updates, ({ where }) => where),
            [{ id: startedRun.id, status: 'started' }],
          )
          assert.match(
            pipe(updates, Arr.last, Option.getOrThrow).set.failure?.cause ?? '',
            new RegExp(
              `^RunStartedError: Run ${startedRun.id} was started by a worker that stopped before it ended(\n|$)`,
            ),
          )
        }).pipe(Effect.provide(layerChatTest(repositories.mocks)))
      },
    )

    it.effect.fails(
      'whose chat the database finds none of dies, failing the Run it started with ChatNotFoundError',
      () => {
        const assistant = recordChatAssistant({ reply: Effect.succeed(sure) })
        const repositories = replyRepositories()
        return Effect.gen(function* () {
          const exit = yield* reply.pipe(Effect.exit)

          const updates = yield* repositories.runs.updates
          assertSchemaEquals(Schema.Array(ChatNotFoundError), defectsOf(exit), [
            new ChatNotFoundError({ id: chatId }),
          ])
          assert.deepStrictEqual(runMoves(updates), ['queued → started', 'started → failed'])
          assert.match(
            pipe(updates, Arr.last, Option.getOrThrow).set.failure?.cause ?? '',
            new RegExp(`^ChatNotFoundError: no chat ${chatId} of the user(\n|$)`),
          )
          assert.deepStrictEqual(yield* assistant.contexts, [])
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

    it.effect.fails(
      "whose prompt and text pass 0.8 of the assistant's tokens limit compacts the context before it stores the reply and ends its Run",
      () => {
        const assistant = recordChatAssistant({
          reply: Effect.succeed(sure),
          summary: Effect.succeed('A summary.'),
        })
        const repositories = replyRepositories({ history: [long, longReply, short] })
        return Effect.gen(function* () {
          yield* reply

          assert.deepStrictEqual(yield* repositories.chats.updates, [
            {
              set: {
                context: { compacted: 'A summary.', headMessageId: short.id },
                id: chatId,
                updatedAt: DateTime.toDateUtc(epoch),
              },
              where: { id: chatId, userId: owner },
            },
          ])
          assert.deepStrictEqual(yield* assistant.summarised, [[long, longReply]])
          assert.deepStrictEqual(runMoves(yield* repositories.runs.updates), [
            'queued → started',
            'started → completed',
          ])
          assert.lengthOf(yield* repositories.messages.inserts, 1)
        }).pipe(
          Effect.provide(
            layerChatTest(repositories.mocks, {
              assistant: assistant.layer,
              chatContextTokensLimit: 150,
              meter: recordBilledOwners().layer,
            }),
          ),
        )
      },
    )

    it.effect.fails(
      "opens its end's transaction once the assistant has answered and summarised",
      () => {
        const assistant = recordChatAssistant({
          reply: Effect.succeed(sure),
          summary: Effect.succeed('A summary.'),
        })
        const repositories = replyRepositories({ history: [long, longReply, short] })
        const counted: Array<Record<string, number>> = []
        const count = Effect.gen(function* () {
          const answers = (yield* assistant.contexts).length
          const summaries = (yield* assistant.summarised).length
          counted.push({ answers, summaries })
        })
        return Effect.gen(function* () {
          yield* reply

          assert.deepStrictEqual(counted, [
            { answers: 1, summaries: 1 }, // at the transaction's open
            { answers: 1, summaries: 1 }, // at its close
          ])
          assert.deepStrictEqual(runMoves(yield* repositories.runs.updates), [
            'queued → started',
            'started → completed',
          ])
        }).pipe(
          Effect.provide(
            layerChatTest(repositories.mocks, {
              assistant: assistant.layer,
              chatContextTokensLimit: 150,
              meter: recordBilledOwners().layer,
              transaction: DbTransaction.layerTestAround(count),
            }),
          ),
        )
      },
    )

    it.effect.fails(
      "writes the cut, the reply and its Run's end in one transaction, opened before them all",
      () => {
        const assistant = recordChatAssistant({
          reply: Effect.succeed(sure),
          summary: Effect.succeed('A summary.'),
        })
        const repositories = replyRepositories({ history: [long, longReply, short] })
        const counted: Array<Record<string, number>> = []
        const count = Effect.gen(function* () {
          const chatWrites = (yield* repositories.chats.updates).length
          const messageWrites = (yield* repositories.messages.inserts).length
          const runWrites = (yield* repositories.runs.updates).length
          counted.push({ chatWrites, messageWrites, runWrites })
        })
        return Effect.gen(function* () {
          yield* reply

          assert.deepStrictEqual(counted, [
            { chatWrites: 0, messageWrites: 0, runWrites: 1 }, // at the transaction's open
            { chatWrites: 1, messageWrites: 1, runWrites: 2 }, // at its close
          ])
          assert.deepStrictEqual(runMoves(yield* repositories.runs.updates), [
            'queued → started',
            'started → completed',
          ])
        }).pipe(
          Effect.provide(
            layerChatTest(repositories.mocks, {
              assistant: assistant.layer,
              chatContextTokensLimit: 150,
              meter: recordBilledOwners().layer,
              transaction: DbTransaction.layerTestAround(count),
            }),
          ),
        )
      },
    )

    it.effect.fails(
      'of a Run settled meanwhile dies in the transaction that holds the cut and the reply',
      () => {
        const repositories = replyRepositories({ history: [long, longReply, short] })
        const rival = rivalWriter(repositories.runs)
        // The rival settles the Run while the assistant answers.
        const assistant = recordChatAssistant({
          reply: rival.settles.pipe(Effect.as(sure)),
          summary: Effect.succeed('A summary.'),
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

          assert.include(defectsOf(exit), rivalMoved)
          assert.deepStrictEqual(counted, [{ chatWrites: 0, messageWrites: 0 }])
          assert.lengthOf(yield* repositories.chats.updates, 1)
          assert.lengthOf(yield* repositories.messages.inserts, 1)
        }).pipe(
          Effect.provide(
            layerChatTest(
              { ...repositories.mocks, runs: rival.runs },
              {
                assistant: assistant.layer,
                chatContextTokensLimit: 150,
                meter: recordBilledOwners().layer,
                transaction: DbTransaction.layerTestAround(count),
              },
            ),
          ),
        )
      },
    )

    it.effect.fails(
      'whose summary fails, asked with the summary the context had, fails its Run with the failure and stores no reply',
      () => {
        const assistant = recordChatAssistant({
          reply: Effect.succeed(sure),
          summary: Effect.fail(assistantOverloaded),
        })
        const repositories = replyRepositories({
          asked: new Chat({
            ...chat,
            context: Option.some({ compacted: 'Before.', headMessageId: long.id }),
          }),
          history: [long, longReply, short],
        })
        return Effect.gen(function* () {
          const error = yield* reply.pipe(Effect.flip)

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
          assert.strictEqual(
            pipe(updates, runMoves, Arr.last, Option.getOrThrow),
            'started → failed',
          )
          assert.include(
            pipe(updates, Arr.last, Option.getOrThrow).set.failure?.cause,
            assistantOverloaded.message,
          )
        }).pipe(
          Effect.provide(
            layerChatTest(repositories.mocks, {
              assistant: assistant.layer,
              chatContextTokensLimit: 150,
              meter: recordBilledOwners().layer,
            }),
          ),
        )
      },
    )

    it.effect.fails('whose summary dies fails its Run and stores no reply', () => {
      const assistant = recordChatAssistant({
        reply: Effect.succeed(sure),
        summary: Effect.die(providerExploded),
      })
      const repositories = replyRepositories({ history: [long, longReply, short] })
      return Effect.gen(function* () {
        const exit = yield* reply.pipe(Effect.exit)

        assert.deepStrictEqual(defectsOf(exit), [providerExploded])
        assert.deepStrictEqual(runMoves(yield* repositories.runs.updates), [
          'queued → started',
          'started → failed',
        ])
        assert.deepStrictEqual(yield* repositories.chats.updates, [])
        assert.deepStrictEqual(yield* repositories.messages.inserts, [])
      }).pipe(
        Effect.provide(
          layerChatTest(repositories.mocks, {
            assistant: assistant.layer,
            chatContextTokensLimit: 150,
            meter: recordBilledOwners().layer,
          }),
        ),
      )
    })

    it.effect.fails(
      "after a cut prompts with the summary and the chat's messages from the start it stored",
      () => {
        const assistant = recordChatAssistant({
          reply: Effect.succeed(sure),
          summary: Effect.succeed('A summary.'),
        })
        const answered = answeredBy(short)
        const history = [long, longReply, answered]
        // The repositories' chat and messages: a chat write is kept, and a read bounded by an id holds to it.
        let written: Partial<ChatEntitySet> = {}
        const repositories: ChatRepositoryMocks = {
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
            insert: () => Effect.void,
            selectMany: ({ id }) =>
              pipe(
                history,
                Arr.filter((message) =>
                  Predicate.hasProperty(id, 'gte') ? message.id >= String(id.gte) : true,
                ),
                Effect.forEach((message) => SchemaCodec.encode(Message)(message)),
              ),
          },
          runs: recordRunWrites({ selectOne: encodeRow(Run)(queuedRun) }).mock,
        }
        return Effect.gen(function* () {
          yield* reply

          yield* reply

          assert.deepStrictEqual(yield* assistant.contexts, [
            history,
            [
              {
                author: 'user',
                text: 'Earlier messages of this conversation are not shown to you. A summary of them:\n\nA summary.',
              },
              answered,
            ],
          ])
        }).pipe(
          Effect.provide(
            layerChatTest(repositories, {
              assistant: assistant.layer,
              chatContextTokensLimit: 150,
              meter: recordBilledOwners().layer,
            }),
          ),
        )
      },
    )

    it.effect.fails("prompts with the chat's messages in order, billed to the Run's user", () => {
      const assistant = recordChatAssistant({ reply: Effect.succeed(sure) })
      const meter = recordBilledOwners()
      const repositories = replyRepositories({
        history: [whatIsThis, aPhoto, andAgain, andNow],
        runs: { selectOne: encodeRow(Run)(lastRun) },
      })
      return Effect.gen(function* () {
        const replies = yield* ReplyToMessageUseCase
        yield* replies.reply(eventOf(lastRun))

        assert.deepStrictEqual(yield* assistant.contexts, [[whatIsThis, aPhoto, andAgain, andNow]])
        assert.deepStrictEqual(yield* meter.billed, [
          { answer: sure, owner: { purpose: LlmUsagePurpose.make('reply'), userId: owner } },
        ])
      }).pipe(
        Effect.provide(
          layerChatTest(repositories.mocks, { assistant: assistant.layer, meter: meter.layer }),
        ),
      )
    })

    it.effect.fails(
      'dies on a completed write to a Run settled meanwhile, failing no Run and taking its message back',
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

          assert.include(defectsOf(exit), rivalMoved)
          assert.deepStrictEqual(runMoves(yield* repositories.runs.updates), ['queued → started'])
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

    it.effect.fails(
      "losing its started write to a rival delivery dies, leaving the rival's Run to it",
      () => {
        const assistant = recordChatAssistant({ reply: Effect.succeed(sure) })
        const repositories = replyRepositories()
        return Effect.gen(function* () {
          const exit = yield* reply.pipe(Effect.exit)

          assert.deepStrictEqual(defectsOf(exit), [rivalMoved])
          assert.deepStrictEqual(yield* assistant.contexts, [])
        }).pipe(
          Effect.provide(
            layerChatTest(
              {
                ...repositories.mocks,
                // The rival started the Run right after this reply read it queued.
                runs: { ...repositories.runs.mock, update: () => Effect.die(rivalMoved) },
              },
              { assistant: assistant.layer },
            ),
          ),
        )
      },
    )

    it.effect.fails(
      "a failed Run's event delivered again after its retry starts the retry's Run, whose own event then fails it as started",
      () => {
        const held = holdCall()
        const assistant = recordChatAssistant({ reply: held.hold.pipe(Effect.as(sure)) })
        // The Run the message's event finds: the retry's, queued until the first delivery starts it.
        const found = Ref.makeUnsafe<Run>(retried)
        const repositories = replyRepositories({
          runs: {
            selectOne: () => Ref.get(found).pipe(Effect.flatMap((run) => encodeRow(Run)(run)())),
          },
        })
        // The retry's own delivery, which fails the Run the first one started.
        const own = rivalWriter(repositories.runs)
        return Effect.gen(function* () {
          const replies = yield* ReplyToMessageUseCase

          const again = yield* replies.reply(eventOf(queuedRun)).pipe(Effect.exit, Effect.forkChild)
          yield* held.reached
          yield* Ref.set(found, new StartedRun({ ...retried, status: 'started' }))
          const ownError = yield* replies.reply(eventOf(retried)).pipe(Effect.flip)
          yield* own.settles
          yield* held.release
          const againExit = yield* Fiber.join(again)

          const updates = yield* repositories.runs.updates
          assert.instanceOf(ownError, RunStartedError)
          assert.deepStrictEqual(Struct.pick(ownError, ['id']), { id: retried.id })
          assert.include(defectsOf(againExit), rivalMoved)
          assert.deepStrictEqual(
            Arr.map(updates, ({ set, where }) => ({
              id: where.id,
              move: `${where.status} → ${set.status}`,
            })),
            [
              { id: retried.id, move: 'queued → started' },
              { id: retried.id, move: 'started → failed' },
            ],
          )
          assert.match(
            pipe(updates, Arr.last, Option.getOrThrow).set.failure?.cause ?? '',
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

    it.effect.fails('a reply that dies once its Run was failed elsewhere fails no Run', () => {
      const held = holdCall()
      const assistant = recordChatAssistant({
        reply: held.hold.pipe(Effect.andThen(Effect.die(providerExploded))),
      })
      const repositories = replyRepositories()
      const rival = rivalWriter(repositories.runs)
      return Effect.gen(function* () {
        const running = yield* reply.pipe(Effect.exit, Effect.forkChild)
        yield* held.reached
        yield* rival.settles
        yield* held.release
        const exit = yield* Fiber.join(running)

        assert.include(defectsOf(exit), rivalMoved)
        assert.deepStrictEqual(runMoves(yield* repositories.runs.updates), ['queued → started'])
      }).pipe(
        Effect.provide(
          layerChatTest(
            { ...repositories.mocks, runs: rival.runs },
            { assistant: assistant.layer, meter: recordBilledOwners().layer },
          ),
        ),
      )
    })

    it.effect.fails(
      "of a message with no active Run in the event's chat of its user fails RunNotFoundError, writing nothing and asking no assistant",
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
            { ...eventOf(queuedRun), status: { in: ['queued', 'started'] } },
          ])
          assert.deepStrictEqual(yield* repositories.runs.updates, [])
          assert.deepStrictEqual(yield* repositories.chats.updates, [])
          assert.deepStrictEqual(yield* repositories.messages.inserts, [])
          assert.deepStrictEqual(yield* assistant.contexts, [])
        }).pipe(Effect.provide(layerChatTest(repositories.mocks, { assistant: assistant.layer })))
      },
    )
  })
})
