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
import { TestClock } from 'effect/testing'

import { LlmUsagePurpose } from '@app-template/application/usage/domain'
import { recordBilledOwners } from '@app-template/application/usage/testing'
import { assertSchemaEquals, epoch, isUuidV7, recordLogs } from '@app-template/packages/testing'

import { Chat, ChatNotFoundError, ChatTitle } from '#chat/domain/chat/chat.model'
import {
  AssistantMessage,
  type Message,
  MessageNotFoundError,
  UserMessage,
} from '#chat/domain/message/message.model'
import { MessageId } from '#chat/domain/message/message.util'
import {
  type ActiveRun,
  CompletedRun,
  QueuedRun,
  Run,
  RunNotFoundError,
  RunStartedError,
  StartedRun,
} from '#chat/domain/run/run.model'
import { RunId } from '#chat/domain/run/run.util'
import type { ChatWhere } from '#chat/infra/data/chat.repository'
import type { MessagesWhere, MessageWhere } from '#chat/infra/data/message.repository'
import { ReplyToMessageUseCase } from '#chat/use-cases/reply-to-message.use-case'
import { recordChatAssistant } from '#testing/chat/chat-assistant.test-fake'
import {
  recordChatReads,
  recordChatWrites,
  recordMessageWrites,
  recordRunWrites,
  stubMessageRead,
} from '#testing/chat/chat-repository.test-fake'
import {
  answeredBy,
  assistantMessageAt,
  assistantOverloaded,
  chat,
  chatId,
  completedRun,
  firstMessage,
  owner,
  queuedRun,
  readQueued,
  startedRun,
  sureMessage,
  sureReply as sure,
  userMessageAt,
} from '#testing/chat/chat.test-fixture'
import {
  type ChatRepositoryMocks,
  DbTransaction,
  layerChatTest,
} from '#testing/chat/chat.test-layer'
import { holdCall, interruptWhileHeld, runMoves } from '#testing/chat/chat.test-util'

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

/** `firstMessage` read with the Run some worker started. */
const startedMessage = new UserMessage({ ...firstMessage, run: startedRun })

/** The Run a retry queues for `queuedRun`'s message once `queuedRun` failed. */
const retried = new QueuedRun({
  ...queuedRun,
  id: RunId.make('0192d4e0-7b3a-7c00-8000-000000000032'),
})

/**
 * The repositories a reply reads, each write and each chat read kept: its user message read
 * through `messages`, finding `firstMessage` with `queuedRun` unless a case gives the read, and
 * `asked`, `chat` unless a case gives one, holding `history`; each Run update passes `guard` first.
 */
function replyRepositories({
  messages = stubMessageRead(() => Effect.succeed(firstMessage)),
  history = [firstMessage],
  asked = chat,
  guard,
}: {
  readonly messages?: ReturnType<typeof stubMessageRead>
  readonly history?: ReadonlyArray<Message>
  readonly asked?: Chat
  readonly guard?: NonNullable<Parameters<typeof recordRunWrites>[0]>['guard']
} = {}) {
  const runWrites = recordRunWrites({ ...UndefinedOr.map(guard, (guard) => ({ guard })) })
  const chatReads = recordChatReads(asked)
  const chatWrites = recordChatWrites(chatReads.mock)
  const messageWrites = recordMessageWrites({
    ...messages,
    select: () => Effect.succeed(history),
  })
  return {
    chatReads,
    chats: chatWrites,
    messages: messageWrites,
    mocks: { chats: chatWrites.mock, messages: messageWrites.mock, runs: runWrites.mock },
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

/** Each of `updates` by its row: the Run's id and the statuses it may still be in. */
const rowsOf = (updates: ReadonlyArray<{ readonly run: Run; readonly where?: unknown }>) =>
  Arr.map(updates, ({ run, ...guarded }) => ({ id: run.id, ...guarded }))

/** What the event of `run` names: its user message, chat and user. */
const eventOf = (run: Run) => ({ chatId: run.chatId, id: run.userMessageId, userId: run.userId })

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
          const halfway = runMoves(yield* repositories.runs.updates)
          yield* TestClock.adjust('500 millis')
          yield* Fiber.join(running)

          assert.deepStrictEqual(runMoves(asked), ['queued → started'])
          assert.deepStrictEqual(rowsOf(asked), [
            { id: queuedRun.id, where: { status: ['queued'] } },
          ])
          assert.deepStrictEqual(halfway, ['queued → started'])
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
          assert.deepStrictEqual((yield* repositories.runs.updates).at(-1), {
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

    it.effect('ends the started Run its write answered, not the one it handed that write', () => {
      const repositories = replyRepositories({
        messages: stubMessageRead(() =>
          Effect.succeed(new UserMessage({ ...firstMessage, run: readQueued })),
        ),
      })
      return Effect.gen(function* () {
        yield* reply

        // The start's write answers `epoch`, where the Run it was handed kept the read's time.
        const ended = Option.getOrThrow(Arr.last(yield* repositories.runs.updates))
        assert.deepStrictEqual(Struct.pick(ended.run, ['id', 'status', 'updatedAt']), {
          id: readQueued.id,
          status: 'completed',
          updatedAt: epoch,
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

    it.effect('interrupted while it reads its message still starts its Run, then fails it', () => {
      const held = holdCall()
      const repositories = replyRepositories({
        messages: stubMessageRead(() => held.hold.pipe(Effect.as(firstMessage))),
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
        {
          ...stubMessageRead(() => Effect.succeed(firstMessage)),
          select: () => Effect.succeed([firstMessage]),
        },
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
        messages: stubMessageRead(() => Effect.succeed(startedMessage)),
      })
      return Effect.gen(function* () {
        yield* reply.pipe(Effect.flip)

        assert.deepStrictEqual(yield* assistant.contexts, [])
      }).pipe(Effect.provide(layerChatTest(repositories.mocks, { assistant: assistant.layer })))
    })

    it.effect(
      'of a Run some worker started fails RunStartedError, failing the Run with its full text as its worker stopped',
      () => {
        const repositories = replyRepositories({
          messages: stubMessageRead(() => Effect.succeed(startedMessage)),
        })
        return Effect.gen(function* () {
          const error = yield* reply.pipe(Effect.flip)

          const updates = yield* repositories.runs.updates
          assert.instanceOf(error, RunStartedError)
          assert.deepStrictEqual(Struct.pick(error, ['id']), {
            id: startedRun.id,
          })
          assert.deepStrictEqual(runMoves(updates), ['started → failed'])
          assert.deepStrictEqual(rowsOf(updates), [
            { id: startedRun.id, where: { status: ['started'] } },
          ])
          assert.match(
            lastFailureOf(updates),
            new RegExp(
              `^RunStartedError: Run ${startedRun.id} was started by a worker that stopped before it ended(\n|$)`,
            ),
          )
        }).pipe(Effect.provide(layerChatTest(repositories.mocks)))
      },
    )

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
          assert.deepStrictEqual(yield* assistant.contexts, [])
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
        // The user renames the chat while the assistant answers.
        const renamed = new Chat({ ...chat, title: Option.some(ChatTitle.make('Lisbon')) })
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
                context: Option.some({ compacted: 'A summary.', headMessageId: short.id }),
              }),
            },
          ])
          assert.deepStrictEqual(yield* assistant.summarised, [[long, longReply]])
          // Read for the reply and its summary, then again right before the cut chat is written.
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

    it.effect("opens its end's transaction once the assistant has answered and summarised", () => {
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
    })

    it.effect(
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

    it.effect(
      'of a Run finished meanwhile dies in the transaction that holds the cut and the reply',
      () => {
        const rival = rivalWriter()
        const repositories = replyRepositories({
          guard: rival.guard,
          history: [long, longReply, short],
        })
        // The rival finishes the Run while the assistant answers.
        const assistant = recordChatAssistant({
          reply: rival.finishes.pipe(Effect.as(sure)),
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
      "after a cut prompts with the summary and the chat's messages from the start it stored",
      () => {
        const assistant = recordChatAssistant({
          reply: Effect.succeed(sure),
          summary: Effect.succeed('A summary.'),
        })
        const answered = answeredBy(short)
        const history = [long, longReply, answered]
        // The first reply reads the uncut chat, for its context and for its cut; the second, the
        // chat that cut left and the messages from the head it stored.
        const cut = new Chat({
          ...chat,
          context: Option.some({ compacted: 'A summary.', headMessageId: answered.id }),
        })
        const chatsRead = Ref.makeUnsafe(0)
        const messageWheres = Ref.makeUnsafe<ReadonlyArray<MessagesWhere>>([])
        const repositories: ChatRepositoryMocks = {
          chats: recordChatWrites({
            getOne: () =>
              Ref.getAndUpdate(chatsRead, (count) => Num.increment(count)).pipe(
                Effect.map((count) => Arr.getUnsafe([chat, chat, cut, cut], count)),
              ),
          }).mock,
          messages: recordMessageWrites({
            ...stubMessageRead(() => Effect.succeed(firstMessage)),
            select: (where) =>
              Ref.updateAndGet(messageWheres, (all) => Arr.append(all, where)).pipe(
                Effect.map((all) => Arr.getUnsafe([history, [answered]], all.length - 1)),
              ),
          }).mock,
          runs: recordRunWrites().mock,
        }
        return Effect.gen(function* () {
          yield* reply

          yield* reply

          assert.deepStrictEqual((yield* Ref.get(messageWheres)).at(-1), {
            chatId,
            id: { from: answered.id },
            userId: owner,
          })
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

    it.effect(
      'whose chat is deleted after the reply and before its summary asks and bills the summary, then dies on the chat it reads for the cut and on failing the Run, both gone',
      () => {
        // Once the chat is deleted, a read of it finds none, and a write of the Run it took along
        // finds no row.
        const runGone = 'the Run went with its chat'
        const deleted = Ref.makeUnsafe(false)
        // The user deletes the chat while the assistant replies.
        const assistant = recordChatAssistant({
          reply: Ref.set(deleted, true).pipe(Effect.as(sure)),
          summary: Effect.succeed('A summary.'),
        })
        const meter = recordBilledOwners()
        const repositories = replyRepositories({
          guard: () =>
            Ref.get(deleted).pipe(
              Effect.flatMap((isDeleted) => (isDeleted ? Effect.die(runGone) : Effect.void)),
            ),
          history: [long, longReply, short],
        })
        return Effect.gen(function* () {
          const exit = yield* reply.pipe(Effect.exit)

          const [chatGone, ...gone] = defectsOf(exit)
          assertSchemaEquals(ChatNotFoundError, chatGone, new ChatNotFoundError({ id: chatId }))
          assert.deepStrictEqual(gone, [runGone])
          assert.deepStrictEqual(
            Arr.map(yield* meter.billed, (bill) => bill.owner),
            [
              { purpose: LlmUsagePurpose.make('reply'), userId: owner },
              { purpose: LlmUsagePurpose.make('summary'), userId: owner },
            ],
          )
          assert.lengthOf(yield* assistant.summarised, 1)
          assert.deepStrictEqual(runMoves(yield* repositories.runs.updates), ['queued → started'])
          assert.deepStrictEqual(yield* repositories.messages.inserts, [])
        }).pipe(
          Effect.provide(
            layerChatTest(
              {
                ...repositories.mocks,
                chats: {
                  ...repositories.mocks.chats,
                  getOne: (where) =>
                    Ref.get(deleted).pipe(
                      Effect.flatMap((isDeleted) =>
                        isDeleted
                          ? Effect.fail(new ChatNotFoundError({ id: where.id }))
                          : repositories.chatReads.mock.getOne(where),
                      ),
                    ),
                },
              },
              { assistant: assistant.layer, chatContextTokensLimit: 150, meter: meter.layer },
            ),
          ),
        )
      },
    )

    it.effect("prompts with the chat's messages in order, billed to the Run's user", () => {
      const assistant = recordChatAssistant({ reply: Effect.succeed(sure) })
      const meter = recordBilledOwners()
      const repositories = replyRepositories({
        history: [whatIsThis, aPhoto, andAgain, andNow],
        messages: stubMessageRead(() =>
          Effect.succeed(new UserMessage({ ...andNow, run: lastRun })),
        ),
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

    it.effect(
      'dies on a completed write to a Run finished meanwhile, failing no Run and taking its message back',
      () => {
        const held = holdCall()
        const assistant = recordChatAssistant({ reply: held.hold.pipe(Effect.as(sure)) })
        const { logs, layer: logger } = recordLogs()
        const rival = rivalWriter()
        const repositories = replyRepositories({ guard: rival.guard })
        return Effect.gen(function* () {
          const running = yield* reply.pipe(Effect.exit, Effect.forkChild)
          yield* held.reached
          yield* rival.finishes
          yield* held.release
          const exit = yield* Fiber.join(running)

          assert.include(defectsOf(exit), rivalMoved)
          assert.deepStrictEqual(runMoves(yield* repositories.runs.updates), ['queued → started'])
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

    it.effect(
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
                runs: {
                  ...repositories.runs.mock,
                  update: () => Effect.die(rivalMoved),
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
        const found = Ref.makeUnsafe<ActiveRun>(retried)
        // The retry's own delivery, which fails the Run the first one started.
        const own = rivalWriter()
        const repositories = replyRepositories({
          guard: own.guard,
          messages: stubMessageRead(() =>
            Ref.get(found).pipe(Effect.map((run) => new UserMessage({ ...firstMessage, run }))),
          ),
        })
        return Effect.gen(function* () {
          const replies = yield* ReplyToMessageUseCase

          const again = yield* replies.reply(eventOf(queuedRun)).pipe(Effect.exit, Effect.forkChild)
          yield* held.reached
          yield* Ref.set(found, new StartedRun({ ...retried, status: 'started' }))
          const ownError = yield* replies.reply(eventOf(retried)).pipe(Effect.flip)
          yield* own.finishes
          yield* held.release
          const againExit = yield* Fiber.join(again)

          const updates = yield* repositories.runs.updates
          assert.instanceOf(ownError, RunStartedError)
          assert.deepStrictEqual(Struct.pick(ownError, ['id']), { id: retried.id })
          assert.include(defectsOf(againExit), rivalMoved)
          assert.deepStrictEqual(runMoves(updates), ['queued → started', 'started → failed'])
          assert.deepStrictEqual(
            Arr.map(updates, ({ run }) => run.id),
            [retried.id, retried.id],
          )
          assert.match(
            lastFailureOf(updates),
            new RegExp(
              `^RunStartedError: Run ${retried.id} was started by a worker that stopped before it ended(\n|$)`,
            ),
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
      const held = holdCall()
      const assistant = recordChatAssistant({
        reply: held.hold.pipe(Effect.andThen(Effect.die(providerExploded))),
      })
      const rival = rivalWriter()
      const repositories = replyRepositories({ guard: rival.guard })
      return Effect.gen(function* () {
        const running = yield* reply.pipe(Effect.exit, Effect.forkChild)
        yield* held.reached
        yield* rival.finishes
        yield* held.release
        const exit = yield* Fiber.join(running)

        assert.include(defectsOf(exit), rivalMoved)
        assert.deepStrictEqual(runMoves(yield* repositories.runs.updates), ['queued → started'])
      }).pipe(
        Effect.provide(
          layerChatTest(repositories.mocks, {
            assistant: assistant.layer,
            meter: recordBilledOwners().layer,
          }),
        ),
      )
    })

    it.effect(
      'of a message whose newest Run is not active fails RunNotFoundError, writing nothing and asking no assistant',
      () => {
        const assistant = recordChatAssistant({ reply: Effect.succeed(sure) })
        const reads = Ref.makeUnsafe<ReadonlyArray<MessageWhere>>([])
        const repositories = replyRepositories({
          messages: stubMessageRead((where) =>
            Ref.update(reads, (all) => Arr.append(all, where)).pipe(
              Effect.as(new UserMessage({ ...firstMessage, run: completedRun })),
            ),
          ),
        })
        return Effect.gen(function* () {
          const error = yield* reply.pipe(Effect.flip)

          assertSchemaEquals(
            RunNotFoundError,
            error,
            new RunNotFoundError({ where: { userMessageId: firstMessage.id } }),
          )
          assert.deepStrictEqual(yield* Ref.get(reads), [
            { author: 'user', chatId, id: firstMessage.id, userId: owner },
          ])
          assert.deepStrictEqual(yield* repositories.runs.updates, [])
          assert.deepStrictEqual(yield* repositories.chats.updates, [])
          assert.deepStrictEqual(yield* repositories.messages.inserts, [])
          assert.deepStrictEqual(yield* assistant.contexts, [])
        }).pipe(Effect.provide(layerChatTest(repositories.mocks, { assistant: assistant.layer })))
      },
    )

    it.effect(
      'of a message not found fails MessageNotFoundError, writing nothing and asking no assistant',
      () => {
        const assistant = recordChatAssistant({ reply: Effect.succeed(sure) })
        const repositories = replyRepositories({
          messages: stubMessageRead((where) =>
            Effect.fail(new MessageNotFoundError({ id: where.id })),
          ),
        })
        return Effect.gen(function* () {
          const error = yield* reply.pipe(Effect.flip)

          assertSchemaEquals(
            MessageNotFoundError,
            error,
            new MessageNotFoundError({ id: firstMessage.id }),
          )
          assert.deepStrictEqual(yield* repositories.runs.updates, [])
          assert.deepStrictEqual(yield* repositories.chats.updates, [])
          assert.deepStrictEqual(yield* repositories.messages.inserts, [])
          assert.deepStrictEqual(yield* assistant.contexts, [])
        }).pipe(Effect.provide(layerChatTest(repositories.mocks, { assistant: assistant.layer })))
      },
    )
  })
})
