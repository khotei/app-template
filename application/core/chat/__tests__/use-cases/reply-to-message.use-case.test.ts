import { assert, describe, it } from '@effect/vitest'
import {
  Array as Arr,
  Cause,
  DateTime,
  Effect,
  Exit,
  Fiber,
  Number as Num,
  Option,
  pipe,
  Ref,
  Schema,
  Struct,
  UndefinedOr,
} from 'effect'
import { Spy, TestClock } from 'effect/testing'

import { LlmUsagePurpose } from '@app-template/application/usage/domain'
import { recordBilledOwners } from '@app-template/application/usage/testing'
import { DbTransaction } from '@app-template/packages/db'
import {
  assertSchemaEquals,
  epoch,
  isUuidV7,
  ranWith,
  recordLogs,
} from '@app-template/packages/testing'

import { ChatMessagePromptBuilder } from '#chat/domain/chat-llm/chat-message-prompt-builder'
import { ChatPromptBuilder } from '#chat/domain/chat-llm/chat-prompt-builder'
import { Chat, ChatNotFoundError, ChatTitle } from '#chat/domain/chat/chat.model'
import { AssistantMessage, type Message } from '#chat/domain/message/message.model'
import { MessageId } from '#chat/domain/message/message.util'
import {
  CompletedRun,
  QueuedRun,
  Run,
  RunFinishedError,
  RunNotFoundError,
  RunStartedError,
  StartedRun,
} from '#chat/domain/run/run.model'
import type { ChatAssistantAnswer } from '#chat/infra/adapters/chat-assistant.llm'
import type { ChatWhere } from '#chat/infra/data/chat.repository'
import type { MessagesWhere } from '#chat/infra/data/message.repository'
import type { RunRepository, RunWhere } from '#chat/infra/data/run.repository'
import { ReplyToMessageUseCase } from '#chat/use-cases/reply-to-message.use-case'
import { recordChatAssistant } from '#testing/chat/chat-assistant.test-fake'
import {
  recordChatReads,
  recordChatWrites,
  recordMessageWrites,
  recordRunWrites,
} from '#testing/chat/chat-repository.test-fake'
import {
  answeredBy,
  assistantMessageAt,
  assistantOverloaded,
  cancelledRun,
  chat,
  chatId,
  completedRun,
  failedRun,
  firstMessage,
  owner,
  queuedRun,
  retriedRun,
  runUsage,
  startedRun,
  sureMessage,
  userMessageAt,
} from '#testing/chat/chat.test-fixture'
import { type ChatRepositoryMocks, layerChatTest } from '#testing/chat/chat.test-layer'
import { holdCall, interruptWhileHeld, runMoves } from '#testing/chat/chat.test-util'

/** The defect the assistant's double dies with. */
const providerExploded = 'provider exploded'

/** The defect a read dies with while the database is down. */
const databaseDown = 'the database is down'

/** The defect a guarded Run write dies with once a rival moved the Run. */
const rivalMoved = 'a rival moved the Run'

const whatIsThis = userMessageAt(1, 'What is this?')
const aPhoto = assistantMessageAt(2, 'A photo.')
const andAgain = userMessageAt(3, 'And again?')
const andNow = userMessageAt(4, 'And now?')

// 135 tokens over 500 characters, under a limit of 150: a compaction keeps a third, the last
// message.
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

/** `queuedRun` as read before `epoch`, so the Run a write returns at `epoch` differs. */
const readQueued = new QueuedRun({ ...queuedRun, updatedAt: DateTime.makeUnsafe(-1000) })

/** The reply a case's assistant returns in place of the language model's. */
const sure = {
  text: 'Sure.',
  usage: runUsage,
} satisfies ChatAssistantAnswer<'generateMessageReply'>

/** A scripted double of the Run's read: each of `reads` in turn, the last again for any after. */
function readInTurn(...reads: Arr.NonEmptyArray<Effect.Effect<Run, RunNotFoundError>>) {
  const count = Ref.makeUnsafe(0)
  return () =>
    Ref.getAndUpdate(count, (done) => Num.increment(done)).pipe(
      Effect.flatMap((done) =>
        Option.getOrElse(Arr.get(reads, done), () => Arr.lastNonEmpty(reads)),
      ),
    )
}

/**
 * The repositories a reply reads, each write and each chat read kept: its Run read through
 * `getRun`, finding `queuedRun`, then `startedRun`, unless a case gives the read, and `asked`,
 * `chat` unless a case gives one, holding `history`; each Run update passes `guard` first.
 */
function replyRepositories({
  getRun = readInTurn(Effect.succeed(queuedRun), Effect.succeed(startedRun)),
  history = [firstMessage],
  asked = chat,
  guard,
}: {
  readonly getRun?: RunRepository['Service']['getOne']
  readonly history?: ReadonlyArray<Message>
  readonly asked?: Chat
  readonly guard?: NonNullable<Parameters<typeof recordRunWrites>[0]>['guard']
} = {}) {
  const runWrites = recordRunWrites({ ...UndefinedOr.map(guard, (guard) => ({ guard })) })
  const chatReads = recordChatReads(asked)
  const chatWrites = recordChatWrites(chatReads.mock)
  const messageWrites = recordMessageWrites({ select: () => Effect.succeed(history) })
  return {
    chatReads,
    chats: chatWrites,
    messages: messageWrites,
    mocks: {
      chats: Struct.pick(chatWrites.mock, ['getOne', 'update']),
      messages: messageWrites.mock,
      runs: { ...Struct.pick(runWrites.mock, ['update']), getOne: getRun },
    },
    runs: runWrites,
  }
}

/**
 * A scripted double of the row a Run's write meets beside a rival writer: each passes until
 * the rival `finishes` the Run, then dies with `rivalMoved`, as a write under a status the Run has
 * left does.
 */
function rivalWriter() {
  const finished = Ref.makeUnsafe(false)
  return {
    finishes: Ref.set(finished, true),
    guard: () =>
      Ref.get(finished).pipe(
        Effect.flatMap((isFinished) => (isFinished ? Effect.die(rivalMoved) : Effect.void)),
      ),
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

/** The failure the last of `updates` writes, its text empty unless that update fails the Run. */
const lastFailureOf = (updates: ReadonlyArray<{ readonly run: Run }>) =>
  pipe(
    updates,
    Arr.last,
    Option.map(({ run }) => run),
    Option.filter((run) => Run.guards.failed(run)),
    Option.map(({ failure }) => failure.cause),
    Option.getOrElse(() => ''),
  )

/** What the event of `run` names: the Run, its chat and user. */
const eventOf = (run: Run) => Struct.pick(run, ['chatId', 'id', 'userId'])

const reply = Effect.gen(function* () {
  const replies = yield* ReplyToMessageUseCase
  return yield* replies.reply(eventOf(queuedRun))
})

describe('ReplyToMessageUseCase', () => {
  describe('reply', () => {
    it.effect(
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
          const halfway = yield* repositories.runs.updates
          yield* TestClock.adjust('500 millis')
          yield* Fiber.join(running)

          assert.deepStrictEqual(runMoves(asked), ['queued → started'])
          assert.deepStrictEqual(
            Arr.map(asked, ({ run, where }) => ({ id: run.id, where })),
            [{ id: queuedRun.id, where: { status: ['queued'] } }],
          )
          assert.deepStrictEqual(runMoves(halfway), ['queued → started'])
          const [replied] = yield* repositories.messages.inserts
          const assistantMessageId = MessageId.make(replied?.id ?? 'no reply was stored')
          const completed = new CompletedRun({ ...completedRun, assistantMessageId })
          assert.isTrue(isUuidV7(assistantMessageId))
          assert.deepStrictEqual(
            replied,
            new AssistantMessage({
              ...sureMessage,
              createdAt: DateTime.makeUnsafe(1000),
              id: assistantMessageId,
              run: completed,
            }),
          )
          assert.deepStrictEqual(Option.getOrThrow(Arr.last(yield* repositories.runs.updates)), {
            run: completed,
            where: { status: ['started'] },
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

    it.effect('fails the started Run its write answered, not the one it handed that write', () => {
      const repositories = replyRepositories({
        getRun: () => Effect.succeed(readQueued),
      })
      return Effect.gen(function* () {
        yield* reply.pipe(Effect.exit)

        // The start's write answers `epoch`, where the Run it was handed kept the read's time.
        const updates = yield* repositories.runs.updates
        const ended = Option.getOrThrow(Arr.last(updates))
        assert.deepStrictEqual(Struct.pick(ended.run, ['id', 'status', 'updatedAt']), {
          id: readQueued.id,
          status: 'failed',
          updatedAt: epoch,
        })
      }).pipe(
        Effect.provide(
          layerChatTest(repositories.mocks, {
            assistant: recordChatAssistant({ reply: Effect.die(providerExploded) }).layer,
            meter: recordBilledOwners().layer,
          }),
        ),
      )
    })

    it.effect('completes the Run as read again once its answer came', () => {
      const readAgain = new StartedRun({ ...startedRun, updatedAt: DateTime.makeUnsafe(500) })
      const repositories = replyRepositories({
        getRun: readInTurn(Effect.succeed(readQueued), Effect.succeed(readAgain)),
      })
      return Effect.gen(function* () {
        yield* reply

        const updates = yield* repositories.runs.updates
        const ended = Option.getOrThrow(Arr.last(updates))
        assert.deepStrictEqual(Struct.pick(ended.run, ['id', 'status', 'updatedAt']), {
          id: readAgain.id,
          status: 'completed',
          updatedAt: readAgain.updatedAt,
        })
      }).pipe(
        Effect.provide(
          layerChatTest(repositories.mocks, {
            assistant: recordChatAssistant({ reply: Effect.succeed(sure) }).layer,
            meter: recordBilledOwners().layer,
          }),
        ),
      )
    })

    it.effect('dies with the assistant and fails the Run it started', () => {
      const assistant = recordChatAssistant({ reply: Effect.die(providerExploded) })
      const repositories = replyRepositories()
      return Effect.gen(function* () {
        const exit = yield* reply.pipe(Effect.exit)

        const updates = yield* repositories.runs.updates
        assert.deepStrictEqual(defectsOf(exit), [providerExploded])
        assert.deepStrictEqual(runMoves(updates), ['queued → started', 'started → failed'])
        assert.include(lastFailureOf(updates), providerExploded)
      }).pipe(
        Effect.provide(
          layerChatTest(repositories.mocks, {
            assistant: assistant.layer,
            meter: recordBilledOwners().layer,
          }),
        ),
      )
    })

    it.effect('interrupted while the assistant answers fails the Run it started', () => {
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

    it.effect('interrupted while it reads its Run still starts its Run, then fails it', () => {
      const held = holdCall()
      const repositories = replyRepositories({
        getRun: () => held.hold.pipe(Effect.as(queuedRun)),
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

    it.effect('interrupted while its end is written still ends its Run completed', () => {
      const held = holdCall()
      const repositories = replyRepositories()
      // The reply's write waits here, inside the transaction that ends the Run.
      const messages = recordMessageWrites(
        { select: () => Effect.succeed([firstMessage]) },
        { before: held.hold },
      ).mock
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

    it.effect('of a Run some worker started asks no assistant', () => {
      const assistant = recordChatAssistant({ reply: Effect.succeed(sure) })
      const repositories = replyRepositories({
        getRun: () => Effect.succeed(startedRun),
      })
      return Effect.gen(function* () {
        yield* reply.pipe(Effect.flip)

        assert.deepStrictEqual(yield* assistant.replyPrompts, [])
      }).pipe(Effect.provide(layerChatTest(repositories.mocks, { assistant: assistant.layer })))
    })

    it.effect(
      'of a Run some worker started fails RunStartedError, failing the Run with its full text as its worker stopped',
      () => {
        const repositories = replyRepositories({
          getRun: () => Effect.succeed(startedRun),
        })
        return Effect.gen(function* () {
          const error = yield* reply.pipe(Effect.flip)

          const updates = yield* repositories.runs.updates
          assert.instanceOf(error, RunStartedError)
          assert.deepStrictEqual(Struct.pick(error, ['id']), {
            id: startedRun.id,
          })
          assert.deepStrictEqual(runMoves(updates), ['started → failed'])
          assert.deepStrictEqual(
            Arr.map(updates, ({ run, where }) => ({ id: run.id, where })),
            [{ id: startedRun.id, where: { status: ['started'] } }],
          )
          assert.match(
            lastFailureOf(updates),
            new RegExp(
              `^RunStartedError: Run ${startedRun.id} was started by a worker that stopped before it ended(\n|$)`,
            ),
          )
        }).pipe(Effect.provide(layerChatTest(repositories.mocks)))
      },
    )

    it.effect('of a Run some worker started, cancelled before it is failed, writes nothing', () => {
      const repositories = replyRepositories({
        getRun: readInTurn(Effect.succeed(startedRun), Effect.succeed(cancelledRun)),
      })
      return Effect.gen(function* () {
        const error = yield* reply.pipe(Effect.flip)

        assert.instanceOf(error, RunStartedError)
        assert.deepStrictEqual(yield* repositories.runs.updates, [])
      }).pipe(Effect.provide(layerChatTest(repositories.mocks)))
    })

    it.effect(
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
            lastFailureOf(updates),
            new RegExp(`^ChatNotFoundError: no chat ${chatId} of the user(\n|$)`),
          )
          assert.deepStrictEqual(yield* assistant.replyPrompts, [])
        }).pipe(
          Effect.provide(
            layerChatTest(
              {
                ...repositories.mocks,
                chats: { getOne: (where) => Effect.fail(new ChatNotFoundError({ id: where.id })) },
              },
              { assistant: assistant.layer },
            ),
          ),
        )
      },
    )

    it.effect(
      "whose prompt and text pass 0.8 of the assistant's tokens limit compacts the context, on the chat as it stands then, before it stores the reply and ends its Run",
      () => {
        const assistant = recordChatAssistant({
          reply: Effect.succeed(sure),
          summary: Effect.succeed('A summary.'),
        })
        // The user renames the chat while the assistant answers; older than the write, so a
        // compacted chat that took new times differs.
        const renamed = new Chat({
          ...chat,
          createdAt: DateTime.makeUnsafe(-2000),
          title: Option.some(ChatTitle.make('Lisbon')),
          updatedAt: DateTime.makeUnsafe(-1000),
        })
        const chatReads = Ref.makeUnsafe<ReadonlyArray<ChatWhere>>([])
        const repositories = replyRepositories({ history: [long, longReply, short] })
        const mocks = {
          ...repositories.mocks,
          chats: {
            ...repositories.mocks.chats,
            getOne: (where: ChatWhere) =>
              Ref.updateAndGet(chatReads, (all) => Arr.append(all, where)).pipe(
                Effect.map((all) => Arr.getUnsafe([chat, renamed], all.length - 1)),
              ),
          },
        }
        return Effect.gen(function* () {
          yield* reply

          assert.deepStrictEqual(yield* repositories.chats.updates, [
            {
              chat: new Chat({
                ...renamed,
                compacted: Option.some({ headMessageId: short.id, summary: 'A summary.' }),
              }),
            },
          ])
          assert.deepStrictEqual(yield* assistant.summaryPrompts, [
            ChatPromptBuilder.buildSummaryPrompt([long, longReply]),
          ])
          // Read for the reply and its summary, then again right before the compacted chat is
          // written.
          assert.deepStrictEqual(yield* Ref.get(chatReads), [
            { id: chatId, userId: owner },
            { id: chatId, userId: owner },
          ])
          assert.deepStrictEqual(runMoves(yield* repositories.runs.updates), [
            'queued → started',
            'started → completed',
          ])
          assert.lengthOf(yield* repositories.messages.inserts, 1)
        }).pipe(
          Effect.provide(
            layerChatTest(mocks, {
              assistant: assistant.layer,
              chatContextTokensLimit: 150,
              meter: recordBilledOwners().layer,
            }),
          ),
        )
      },
    )

    it.effect(
      "answers and summarises before its end's transaction, which holds the compaction",
      () => {
        const assistant = recordChatAssistant({
          reply: Effect.succeed(sure),
          summary: Effect.succeed('A summary.'),
        })
        const repositories = replyRepositories({ history: [long, longReply, short] })
        const counted = Spy.effect((_at: Record<string, number>) => Effect.void)
        const count = Effect.gen(function* () {
          const answers = (yield* assistant.replyPrompts).length
          const chatWrites = (yield* repositories.chats.updates).length
          const summaries = (yield* assistant.summaryPrompts).length
          yield* counted({ answers, chatWrites, summaries })
        })
        return Effect.gen(function* () {
          yield* reply

          assert.deepStrictEqual(yield* ranWith(counted), [
            { answers: 1, chatWrites: 0, summaries: 1 }, // at the transaction's open
            { answers: 1, chatWrites: 1, summaries: 1 }, // at its close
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

    it.effect(
      'whose summary fails, asked with the summary the context had, fails its Run with the failure and stores no reply',
      () => {
        const assistant = recordChatAssistant({
          reply: Effect.succeed(sure),
          summary: Effect.fail(assistantOverloaded),
        })
        const repositories = replyRepositories({
          asked: new Chat({
            ...chat,
            compacted: Option.some({ headMessageId: long.id, summary: 'Before.' }),
          }),
          history: [long, longReply, short],
        })
        return Effect.gen(function* () {
          const error = yield* reply.pipe(Effect.flip)

          const updates = yield* repositories.runs.updates
          assert.strictEqual(error, assistantOverloaded)
          assert.deepStrictEqual(yield* assistant.summaryPrompts, [
            ChatPromptBuilder.buildSummaryPrompt(
              ChatMessagePromptBuilder.buildPrompt({
                compacted: Option.some({ headMessageId: long.id, summary: 'Before.' }),
                messages: [long, longReply],
              }),
            ),
          ])
          assert.deepStrictEqual(yield* repositories.chats.updates, [])
          assert.deepStrictEqual(yield* repositories.messages.inserts, [])
          assert.strictEqual(
            pipe(updates, runMoves, Arr.last, Option.getOrThrow),
            'started → failed',
          )
          assert.include(lastFailureOf(updates), assistantOverloaded.message)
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

    it.effect('whose summary dies fails its Run and stores no reply', () => {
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

    it.effect(
      "after a compaction prompts with the summary and the chat's messages from the start it stored",
      () => {
        const assistant = recordChatAssistant({
          reply: Effect.succeed(sure),
          summary: Effect.succeed('A summary.'),
        })
        const answered = answeredBy(short)
        const history = [long, longReply, answered]
        // The first reply reads the chat never compacted, for its context and for its
        // compaction; the second, the chat that compaction left and the messages from the head it
        // stored.
        const compactedChat = new Chat({
          ...chat,
          compacted: Option.some({ headMessageId: answered.id, summary: 'A summary.' }),
        })
        const chatsRead = Ref.makeUnsafe(0)
        const messageWheres = Ref.makeUnsafe<ReadonlyArray<MessagesWhere>>([])
        const repositories: ChatRepositoryMocks = {
          chats: {
            getOne: () =>
              Ref.getAndUpdate(chatsRead, (count) => Num.increment(count)).pipe(
                Effect.map((count) =>
                  Arr.getUnsafe([chat, chat, compactedChat, compactedChat], count),
                ),
              ),
            update: recordChatWrites().mock.update,
          },
          messages: recordMessageWrites({
            select: (where) =>
              Ref.updateAndGet(messageWheres, (all) => Arr.append(all, where)).pipe(
                Effect.map((all) => Arr.getUnsafe([history, [answered]], all.length - 1)),
              ),
          }).mock,
          runs: {
            ...Struct.pick(recordRunWrites().mock, ['update']),
            getOne: readInTurn(
              Effect.succeed(queuedRun),
              Effect.succeed(startedRun),
              Effect.succeed(queuedRun),
              Effect.succeed(startedRun),
            ),
          },
        }
        return Effect.gen(function* () {
          yield* reply

          yield* reply

          assert.deepStrictEqual(Option.getOrThrow(Arr.last(yield* Ref.get(messageWheres))), {
            chatId,
            id: { from: answered.id },
            userId: owner,
          })
          assert.deepStrictEqual(yield* assistant.replyPrompts, [
            ChatPromptBuilder.buildReplyPrompt(history),
            ChatPromptBuilder.buildReplyPrompt(
              ChatMessagePromptBuilder.buildPrompt({
                compacted: compactedChat.compacted,
                messages: [answered],
              }),
            ),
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

    it.effect("prompts with the chat's messages in order, billed to the Run's user", () => {
      const assistant = recordChatAssistant({ reply: Effect.succeed(sure) })
      const meter = recordBilledOwners()
      const repositories = replyRepositories({
        getRun: readInTurn(
          Effect.succeed(lastRun),
          Effect.succeed(new StartedRun({ ...lastRun, status: 'started' })),
        ),
        history: [whatIsThis, aPhoto, andAgain, andNow],
      })
      return Effect.gen(function* () {
        const replies = yield* ReplyToMessageUseCase

        yield* replies.reply(eventOf(lastRun))

        assert.deepStrictEqual(yield* assistant.replyPrompts, [
          ChatPromptBuilder.buildReplyPrompt([whatIsThis, aPhoto, andAgain, andNow]),
        ])
        assert.deepStrictEqual(yield* meter.billed, [
          { answer: sure, owner: { purpose: LlmUsagePurpose.make('reply'), userId: owner } },
        ])
      }).pipe(
        Effect.provide(
          layerChatTest(repositories.mocks, { assistant: assistant.layer, meter: meter.layer }),
        ),
      )
    })

    it.effect.each([
      {
        again: Effect.succeed(cancelledRun),
        end: new RunFinishedError({ id: queuedRun.id }),
        name: 'its user cancelled',
      },
      {
        again: Effect.fail(new RunNotFoundError({ id: queuedRun.id })),
        end: new RunNotFoundError({ id: queuedRun.id }),
        name: 'deleted with its chat',
      },
    ])(
      'of a Run $name while the assistant answered fails $end._tag, billed, writing neither the reply, the compaction nor the Run',
      ({ again, end }) => {
        const assistant = recordChatAssistant({
          reply: Effect.succeed(sure),
          summary: Effect.succeed('A summary.'),
        })
        const meter = recordBilledOwners()
        const repositories = replyRepositories({
          getRun: readInTurn(Effect.succeed(queuedRun), again),
          history: [long, longReply, short],
        })
        return Effect.gen(function* () {
          const error = yield* reply.pipe(Effect.flip)

          assertSchemaEquals(Schema.Union([RunFinishedError, RunNotFoundError]), error, end)
          assert.deepStrictEqual(runMoves(yield* repositories.runs.updates), ['queued → started'])
          assert.deepStrictEqual(yield* repositories.chats.updates, [])
          assert.deepStrictEqual(yield* repositories.messages.inserts, [])
          assert.deepInclude(yield* meter.billed, {
            answer: sure,
            owner: { purpose: LlmUsagePurpose.make('reply'), userId: owner },
          })
        }).pipe(
          Effect.provide(
            layerChatTest(repositories.mocks, {
              assistant: assistant.layer,
              chatContextTokensLimit: 150,
              meter: meter.layer,
            }),
          ),
        )
      },
    )

    it.effect.each([
      {
        again: Effect.succeed(cancelledRun),
        answers: { reply: Effect.never },
        end: new RunFinishedError({ id: queuedRun.id }),
        name: 'cancelled before its answer',
      },
      {
        again: Effect.succeed(cancelledRun),
        answers: { reply: Effect.succeed(sure), summary: Effect.never },
        end: new RunFinishedError({ id: queuedRun.id }),
        name: 'cancelled before its summary',
      },
      {
        again: Effect.fail(new RunNotFoundError({ id: queuedRun.id })),
        answers: { reply: Effect.never },
        end: new RunNotFoundError({ id: queuedRun.id }),
        name: 'deleted before its answer',
      },
    ])(
      'of a Run $name came ends the call after 2 seconds and fails $end._tag, writing neither the reply, the compaction nor the Run',
      ({ again, answers, end }) => {
        const repositories = replyRepositories({
          getRun: readInTurn(Effect.succeed(queuedRun), again),
          history: [long, longReply, short],
        })
        return Effect.gen(function* () {
          const running = yield* Effect.forkChild(Effect.flip(reply))
          yield* TestClock.adjust('2 seconds')
          const error = yield* Fiber.join(running)

          assertSchemaEquals(Schema.Union([RunFinishedError, RunNotFoundError]), error, end)
          assert.deepStrictEqual(runMoves(yield* repositories.runs.updates), ['queued → started'])
          assert.deepStrictEqual(yield* repositories.chats.updates, [])
          assert.deepStrictEqual(yield* repositories.messages.inserts, [])
        }).pipe(
          Effect.provide(
            layerChatTest(repositories.mocks, {
              assistant: recordChatAssistant(answers).layer,
              chatContextTokensLimit: 150,
              meter: recordBilledOwners().layer,
            }),
          ),
        )
      },
    )

    it.effect('of a Run cancelled before its answer came logs a usage it could not write', () => {
      const { logs, layer: logger } = recordLogs()
      const repositories = replyRepositories({
        getRun: readInTurn(Effect.succeed(queuedRun), Effect.succeed(cancelledRun)),
      })
      return Effect.gen(function* () {
        const running = yield* Effect.forkChild(Effect.flip(reply))
        yield* TestClock.adjust('2 seconds')
        const error = yield* Fiber.join(running)

        assertSchemaEquals(RunFinishedError, error, new RunFinishedError({ id: queuedRun.id }))
        assert.deepStrictEqual(logs, [
          { annotations: {}, level: 'Error', message: 'answer died as it was ended' },
        ])
      }).pipe(
        Effect.provide([
          layerChatTest(repositories.mocks, {
            assistant: recordChatAssistant({
              reply: Effect.never.pipe(Effect.onInterrupt(() => Effect.die(databaseDown))),
            }).layer,
            meter: recordBilledOwners().layer,
          }),
          logger,
        ]),
      )
    })

    it.effect(
      'whose Run cannot be read while the assistant answers still stores its answer',
      () => {
        const { logs, layer: logger } = recordLogs()
        const repositories = replyRepositories({
          getRun: readInTurn(
            Effect.succeed(queuedRun),
            Effect.die(databaseDown),
            Effect.succeed(startedRun),
          ),
        })
        return Effect.gen(function* () {
          const running = yield* Effect.forkChild(reply)
          yield* TestClock.adjust('5 seconds')
          yield* Fiber.join(running)

          assert.deepStrictEqual(runMoves(yield* repositories.runs.updates), [
            'queued → started',
            'started → completed',
          ])
          assert.lengthOf(yield* repositories.messages.inserts, 1)
          assert.deepStrictEqual(logs, [
            { annotations: {}, level: 'Warn', message: 'run not read while its answer comes' },
          ])
        }).pipe(
          Effect.provide([
            layerChatTest(repositories.mocks, {
              assistant: recordChatAssistant({
                reply: Effect.succeed(sure).pipe(Effect.delay('5 seconds')),
              }).layer,
              meter: recordBilledOwners().layer,
            }),
            logger,
          ]),
        )
      },
    )

    it.effect(
      "fails with the assistant's error once its user cancelled the Run, failing no Run",
      () => {
        const repositories = replyRepositories({
          getRun: readInTurn(Effect.succeed(queuedRun), Effect.succeed(cancelledRun)),
        })
        return Effect.gen(function* () {
          const error = yield* reply.pipe(Effect.flip)

          assert.strictEqual(error, assistantOverloaded)
          assert.deepStrictEqual(runMoves(yield* repositories.runs.updates), ['queued → started'])
        }).pipe(
          Effect.provide(
            layerChatTest(repositories.mocks, {
              assistant: recordChatAssistant({ reply: Effect.fail(assistantOverloaded) }).layer,
              meter: recordBilledOwners().layer,
            }),
          ),
        )
      },
    )

    it.effect(
      'interrupted once its user cancelled the Run ends interrupted, failing no Run',
      () => {
        const held = holdCall()
        const repositories = replyRepositories({
          getRun: readInTurn(Effect.succeed(queuedRun), Effect.succeed(cancelledRun)),
        })
        return Effect.gen(function* () {
          const running = yield* Effect.forkChild(reply)
          yield* held.reached
          yield* Fiber.interrupt(running)
          const exit = yield* Fiber.await(running)

          assert.isTrue(Exit.hasInterrupts(exit))
          assert.deepStrictEqual(defectsOf(exit), [])
          assert.deepStrictEqual(runMoves(yield* repositories.runs.updates), ['queued → started'])
        }).pipe(
          Effect.provide(
            layerChatTest(repositories.mocks, {
              assistant: recordChatAssistant({ reply: held.hold.pipe(Effect.as(sure)) }).layer,
              meter: recordBilledOwners().layer,
            }),
          ),
        )
      },
    )

    it.effect("dies where the Run cannot be read again after the assistant's error", () => {
      const repositories = replyRepositories({
        getRun: readInTurn(Effect.succeed(queuedRun), Effect.die(databaseDown)),
      })
      return Effect.gen(function* () {
        const exit = yield* reply.pipe(Effect.exit)

        // No typed failure is left for the handler to end the delivery by.
        assert.deepStrictEqual(defectsOf(exit), [assistantOverloaded, databaseDown])
        assert.isFalse(Exit.hasFails(exit))
      }).pipe(
        Effect.provide(
          layerChatTest(repositories.mocks, {
            assistant: recordChatAssistant({ reply: Effect.fail(assistantOverloaded) }).layer,
            meter: recordBilledOwners().layer,
          }),
        ),
      )
    })

    it.effect(
      'dies on a completed write to a Run a rival ended since its read, failing no Run',
      () => {
        const { logs, layer: logger } = recordLogs()
        const rival = rivalWriter()
        const repositories = replyRepositories({
          getRun: readInTurn(
            Effect.succeed(queuedRun),
            rival.finishes.pipe(Effect.as(startedRun)),
            Effect.succeed(cancelledRun),
          ),
          guard: rival.guard,
        })
        return Effect.gen(function* () {
          const exit = yield* reply.pipe(Effect.exit)

          assert.deepStrictEqual(defectsOf(exit), [rivalMoved])
          assert.deepStrictEqual(runMoves(yield* repositories.runs.updates), ['queued → started'])
          assert.deepStrictEqual(logs, [])
        }).pipe(
          Effect.provide([
            layerChatTest(repositories.mocks, {
              assistant: recordChatAssistant({ reply: Effect.succeed(sure) }).layer,
              meter: recordBilledOwners().layer,
            }),
            logger,
          ]),
        )
      },
    )

    it.effect(
      "losing its started write to a rival delivery dies, leaving the rival's Run to it",
      () => {
        const assistant = recordChatAssistant({ reply: Effect.succeed(sure) })
        const repositories = replyRepositories()
        const update = Spy.effect((_run: unknown) => Effect.die(rivalMoved))
        return Effect.gen(function* () {
          const exit = yield* reply.pipe(Effect.exit)

          assert.deepStrictEqual(defectsOf(exit), [rivalMoved])
          assert.lengthOf(yield* ranWith(update), 1)
          assert.deepStrictEqual(yield* assistant.replyPrompts, [])
        }).pipe(
          Effect.provide(
            layerChatTest(
              {
                ...repositories.mocks,
                // The rival started the Run right after this reply read it queued.
                runs: { ...repositories.mocks.runs, update },
              },
              { assistant: assistant.layer },
            ),
          ),
        )
      },
    )

    it.effect(
      "a failed Run's event delivered again while its retry is answered is refused, and the retry completes",
      () => {
        const held = holdCall()
        const assistant = recordChatAssistant({ reply: held.hold.pipe(Effect.as(sure)) })
        // The retry's Run, the failed one's of the second delivery, the retry's once answered.
        const found = readInTurn(
          Effect.succeed(retriedRun),
          Effect.succeed(failedRun),
          Effect.succeed(new StartedRun({ ...retriedRun, status: 'started' })),
        )
        const getRun = Spy.effect((_where: RunWhere) => found())
        const repositories = replyRepositories({ getRun })
        return Effect.gen(function* () {
          const replies = yield* ReplyToMessageUseCase

          const answering = yield* replies.reply(eventOf(retriedRun)).pipe(Effect.forkChild)
          yield* held.reached
          const again = yield* replies.reply(eventOf(failedRun)).pipe(Effect.flip)
          yield* held.release
          yield* Fiber.join(answering)

          const updates = yield* repositories.runs.updates
          assertSchemaEquals(RunFinishedError, again, new RunFinishedError({ id: failedRun.id }))
          assert.deepStrictEqual(yield* ranWith(getRun), [
            eventOf(retriedRun),
            eventOf(failedRun),
            eventOf(retriedRun),
          ])
          assert.deepStrictEqual(runMoves(updates), ['queued → started', 'started → completed'])
          assert.deepStrictEqual(
            Arr.map(updates, ({ run }) => run.id),
            [retriedRun.id, retriedRun.id],
          )
        }).pipe(
          Effect.provide(
            layerChatTest(repositories.mocks, {
              assistant: assistant.layer,
              meter: recordBilledOwners().layer,
            }),
          ),
        )
      },
    )

    it.effect('a reply that dies once its Run was failed elsewhere fails no Run', () => {
      const repositories = replyRepositories({
        getRun: readInTurn(Effect.succeed(queuedRun), Effect.succeed(failedRun)),
      })
      return Effect.gen(function* () {
        const exit = yield* reply.pipe(Effect.exit)

        assert.deepStrictEqual(defectsOf(exit), [providerExploded])
        assert.deepStrictEqual(runMoves(yield* repositories.runs.updates), ['queued → started'])
      }).pipe(
        Effect.provide(
          layerChatTest(repositories.mocks, {
            assistant: recordChatAssistant({ reply: Effect.die(providerExploded) }).layer,
            meter: recordBilledOwners().layer,
          }),
        ),
      )
    })

    it.effect.each<{ readonly run: Run }>([
      { run: completedRun },
      { run: failedRun },
      { run: cancelledRun },
    ])(
      'of a $run.status Run fails RunFinishedError, writing nothing and asking no assistant',
      ({ run }) => {
        const assistant = recordChatAssistant({ reply: Effect.succeed(sure) })
        const getRun = Spy.effect((_where: RunWhere) => Effect.succeed(run))
        const repositories = replyRepositories({ getRun })
        return Effect.gen(function* () {
          const error = yield* reply.pipe(Effect.flip)

          assertSchemaEquals(RunFinishedError, error, new RunFinishedError({ id: run.id }))
          assert.deepStrictEqual(yield* ranWith(getRun), [
            { chatId, id: queuedRun.id, userId: owner },
          ])
          assert.deepStrictEqual(yield* repositories.runs.updates, [])
          assert.deepStrictEqual(yield* repositories.chats.updates, [])
          assert.deepStrictEqual(yield* repositories.messages.inserts, [])
          assert.deepStrictEqual(yield* assistant.replyPrompts, [])
        }).pipe(Effect.provide(layerChatTest(repositories.mocks, { assistant: assistant.layer })))
      },
    )

    it.effect(
      'of a Run not found fails RunNotFoundError, writing nothing and asking no assistant',
      () => {
        const assistant = recordChatAssistant({ reply: Effect.succeed(sure) })
        const repositories = replyRepositories({
          getRun: (where) => Effect.fail(new RunNotFoundError({ id: where.id })),
        })
        return Effect.gen(function* () {
          const error = yield* reply.pipe(Effect.flip)

          assertSchemaEquals(RunNotFoundError, error, new RunNotFoundError({ id: queuedRun.id }))
          assert.deepStrictEqual(yield* repositories.runs.updates, [])
          assert.deepStrictEqual(yield* repositories.chats.updates, [])
          assert.deepStrictEqual(yield* repositories.messages.inserts, [])
          assert.deepStrictEqual(yield* assistant.replyPrompts, [])
        }).pipe(Effect.provide(layerChatTest(repositories.mocks, { assistant: assistant.layer })))
      },
    )
  })
})
