import { assert, describe, it } from '@effect/vitest'
import {
  Array as Arr,
  DateTime,
  Effect,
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

import {
  AssistantMessage,
  Chat,
  ChatNotFoundError,
  ChatTitle,
  CompletedRun,
  MessageId,
  QueuedRun,
  Run,
  RunFinishedError,
  RunNotFoundError,
  RunStartedError,
  StartedRun,
} from '@app-template/domain/chat'
import {
  cancelledRun,
  chat,
  chatId,
  completedRun,
  failedRun,
  owner,
  queuedRun,
  retriedRun,
  runUsage,
  startedRun,
  sureMessage,
} from '@app-template/domain/chat/testing'
import {
  assertSchemaEquals,
  defectsOf,
  epoch,
  holdCall,
  isUuidV7,
  ranWith,
  recordLogs,
} from '@app-template/packages/testing'

import type { RunRepository, RunWhere } from '#chat/infra/data/run.repository'
import { type ChatReply, ReplyRunFlow } from '#chat/services/reply-run-flow'
import { DbTransaction } from '#db'
import {
  recordChatReads,
  recordChatWrites,
  recordMessageWrites,
  recordRunWrites,
} from '#testing/chat/chat-repository.test-fake'
import { layerChatTest } from '#testing/chat/chat.test-layer'
import { runMoves } from '#testing/chat/chat.test-util'

/** The defect a case's work dies with. */
const providerExploded = 'provider exploded'

/** The defect a guarded Run write dies with once a rival moved the Run. */
const rivalMoved = 'a rival moved the Run'

/** `queuedRun` as read before `epoch`, so the Run a write returns at `epoch` differs. */
const readQueued = new QueuedRun({ ...queuedRun, updatedAt: DateTime.makeUnsafe(-1000) })

/** What a case's work returns. */
const sure = { compacted: Option.none(), text: 'Sure.', usage: runUsage } satisfies ChatReply

/** `sure` of a chat whose context it compacted. */
const sureCompacted = {
  ...sure,
  compacted: Option.some({ headMessageId: sureMessage.id, text: 'A summary.' }),
} satisfies ChatReply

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
 * The repositories a Run's moves read, each write and each chat read kept: its Run read through
 * `getRun`, finding `queuedRun`, then `startedRun`, unless a case gives the read, and `found`,
 * `chat` unless a case gives one; each Run update passes `guard` first, each message's insert runs
 * `beforeInsert` first.
 */
function flowRepositories({
  getRun = readInTurn(Effect.succeed(queuedRun), Effect.succeed(startedRun)),
  found = chat,
  guard,
  beforeInsert,
}: {
  readonly getRun?: RunRepository['Service']['getOne']
  readonly found?: Chat
  readonly guard?: NonNullable<Parameters<typeof recordRunWrites>[0]>['guard']
  readonly beforeInsert?: Effect.Effect<void>
} = {}) {
  const runs = recordRunWrites({ ...UndefinedOr.map(guard, (guard) => ({ guard })) })
  const chatReads = recordChatReads(found)
  const chats = recordChatWrites(chatReads.mock)
  const messages = recordMessageWrites(
    {},
    { ...UndefinedOr.map(beforeInsert, (before) => ({ before })) },
  )
  return {
    chatReads: chatReads.reads,
    chats,
    messages,
    mocks: {
      chats: Struct.pick(chats.mock, ['getOne', 'update']),
      messages: messages.mock,
      runs: { ...Struct.pick(runs.mock, ['update']), getOne: getRun },
    },
    runs,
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

/** Handles the event of `queuedRun` with `work`. */
const handleWith = <E>(work: (run: StartedRun) => Effect.Effect<ChatReply, E>) =>
  Effect.gen(function* () {
    const flow = yield* ReplyRunFlow
    yield* flow.withHandle(eventOf(queuedRun), work)
  })

describe('ReplyRunFlow', () => {
  describe('withHandle', () => {
    it.effect(
      "moves the Run to started, then writes the assistant's message and completed with the reply's usage",
      () => {
        const { logs, layer: logger } = recordLogs()
        const repositories = flowRepositories()
        const work = Spy.effect((_run: StartedRun) =>
          Effect.succeed(sure).pipe(Effect.delay('3 seconds')),
        )
        return Effect.gen(function* () {
          const running = yield* Effect.forkChild(handleWith(work))
          // Past the first read of the Run, which finds it started, so the work goes on.
          yield* TestClock.adjust('2500 millis')
          const halfway = yield* repositories.runs.updates
          yield* TestClock.adjust('500 millis')
          yield* Fiber.join(running)

          assert.deepStrictEqual(yield* ranWith(work), [startedRun])
          assert.deepStrictEqual(halfway, [{ run: startedRun, where: { status: ['queued'] } }])
          const [replied] = yield* repositories.messages.inserts
          const assistantMessageId = MessageId.make(replied?.id ?? 'no reply was stored')
          const completed = new CompletedRun({ ...completedRun, assistantMessageId })
          assert.isTrue(isUuidV7(assistantMessageId))
          assert.deepStrictEqual(
            replied,
            new AssistantMessage({
              ...sureMessage,
              createdAt: DateTime.makeUnsafe(3000),
              id: assistantMessageId,
              run: completed,
            }),
          )
          assert.deepStrictEqual(Arr.drop(yield* repositories.runs.updates, 1), [
            { run: completed, where: { status: ['started'] } },
          ])
          assert.deepStrictEqual(yield* repositories.chats.updates, [])
          assert.deepStrictEqual(logs, [])
        }).pipe(Effect.provide([layerChatTest(repositories.mocks), logger]))
      },
    )

    it.effect('fails the started Run its write answered, not the one it handed that write', () => {
      const repositories = flowRepositories({ getRun: () => Effect.succeed(readQueued) })
      return Effect.gen(function* () {
        yield* handleWith(() => Effect.die(providerExploded)).pipe(Effect.exit)

        // The start's write answers `epoch`, where the Run it was handed kept the read's time.
        const updates = yield* repositories.runs.updates
        const ended = Option.getOrThrow(Arr.last(updates))
        assert.deepStrictEqual(Struct.pick(ended.run, ['id', 'status', 'updatedAt']), {
          id: readQueued.id,
          status: 'failed',
          updatedAt: epoch,
        })
        assert.include(lastFailureOf(updates), providerExploded)
      }).pipe(Effect.provide(layerChatTest(repositories.mocks)))
    })

    it.effect('completes the Run as read again once its work returned', () => {
      const readAgain = new StartedRun({ ...startedRun, updatedAt: DateTime.makeUnsafe(500) })
      const repositories = flowRepositories({
        getRun: readInTurn(Effect.succeed(readQueued), Effect.succeed(readAgain)),
      })
      return Effect.gen(function* () {
        yield* handleWith(() => Effect.succeed(sure))

        const ended = Option.getOrThrow(Arr.last(yield* repositories.runs.updates))
        assert.deepStrictEqual(Struct.pick(ended.run, ['id', 'status', 'updatedAt']), {
          id: readAgain.id,
          status: 'completed',
          updatedAt: readAgain.updatedAt,
        })
      }).pipe(Effect.provide(layerChatTest(repositories.mocks)))
    })

    it.effect(
      'once its work returned keeps the compaction on the chat as it stands then, its message before its Run, in one transaction',
      () => {
        // The user renames the chat while the assistant answers; older than the write, so a
        // compacted chat that took new times differs.
        const renamed = new Chat({
          ...chat,
          createdAt: DateTime.makeUnsafe(-2000),
          title: Option.some(ChatTitle.make('Lisbon')),
          updatedAt: DateTime.makeUnsafe(-1000),
        })
        const returned = Spy.effect((_reply: ChatReply) => Effect.void)
        const counted = Spy.effect((_at: Record<string, number>) => Effect.void)
        const count: Effect.Effect<void> = Effect.suspend(() =>
          Effect.gen(function* () {
            const chats = (yield* repositories.chats.updates).length
            const messages = (yield* repositories.messages.inserts).length
            const runs = (yield* repositories.runs.updates).length
            const returns = (yield* ranWith(returned)).length
            yield* counted({ chats, messages, returns, runs })
          }),
        )
        const repositories = flowRepositories({ beforeInsert: count, found: renamed })
        return Effect.gen(function* () {
          yield* handleWith(() => Effect.succeed(sureCompacted).pipe(Effect.tap(returned)))

          assert.deepStrictEqual(yield* repositories.chats.updates, [
            { chat: new Chat({ ...renamed, compacted: sureCompacted.compacted }) },
          ])
          assert.deepStrictEqual(yield* repositories.chatReads, [{ id: chatId, userId: owner }])
          assert.deepStrictEqual(runMoves(yield* repositories.runs.updates), [
            'queued → started',
            'started → completed',
          ])
          assert.deepStrictEqual(yield* ranWith(counted), [
            { chats: 0, messages: 0, returns: 1, runs: 1 }, // at the transaction's open
            { chats: 1, messages: 0, returns: 1, runs: 1 }, // as the message is inserted
            { chats: 1, messages: 1, returns: 1, runs: 2 }, // at its close
          ])
        }).pipe(
          Effect.provide(
            layerChatTest(repositories.mocks, {
              transaction: DbTransaction.layerTestAround(count),
            }),
          ),
        )
      },
    )

    it.effect(
      'whose chat the database finds none of dies, failing the Run it started with ChatNotFoundError',
      () => {
        const repositories = flowRepositories()
        return Effect.gen(function* () {
          const exit = yield* handleWith(() => Effect.succeed(sureCompacted)).pipe(Effect.exit)

          const updates = yield* repositories.runs.updates
          assertSchemaEquals(Schema.Array(ChatNotFoundError), defectsOf(exit), [
            new ChatNotFoundError({ id: chatId }),
          ])
          assert.deepStrictEqual(runMoves(updates), ['queued → started', 'started → failed'])
          assert.match(
            lastFailureOf(updates),
            new RegExp(`^ChatNotFoundError: no chat ${chatId} of the user(\n|$)`),
          )
          assert.deepStrictEqual(yield* repositories.messages.inserts, [])
        }).pipe(
          Effect.provide(
            layerChatTest({
              ...repositories.mocks,
              chats: { getOne: (where) => Effect.fail(new ChatNotFoundError({ id: where.id })) },
            }),
          ),
        )
      },
    )

    it.effect(
      'of a Run some worker started asks no work, failing the Run with the full text of RunStartedError',
      () => {
        const { logs, layer: logger } = recordLogs()
        const repositories = flowRepositories({ getRun: () => Effect.succeed(startedRun) })
        const work = Spy.effect((_run: StartedRun) => Effect.succeed(sure))
        return Effect.gen(function* () {
          yield* handleWith(work)

          const updates = yield* repositories.runs.updates
          assert.deepStrictEqual(yield* ranWith(work), [])
          assert.deepStrictEqual(
            Arr.map(updates, ({ run, where }) => ({ id: run.id, status: run.status, where })),
            [{ id: startedRun.id, status: 'failed', where: { status: ['started'] } }],
          )
          assert.match(
            lastFailureOf(updates),
            new RegExp(
              `^RunStartedError: Run ${startedRun.id} was started by a worker that stopped before it ended(\n|$)`,
            ),
          )
          assert.deepStrictEqual(
            Arr.map(logs, (line) => Struct.pick(line, ['level', 'message'])),
            [{ level: 'Warn', message: 'run failed' }],
          )
          assert.instanceOf(logs[0]?.error, RunStartedError)
        }).pipe(Effect.provide([layerChatTest(repositories.mocks), logger]))
      },
    )

    it.effect('of a Run some worker started, cancelled before it is failed, writes nothing', () => {
      const { logs, layer: logger } = recordLogs()
      const repositories = flowRepositories({
        getRun: readInTurn(Effect.succeed(startedRun), Effect.succeed(cancelledRun)),
      })
      return Effect.gen(function* () {
        yield* handleWith(() => Effect.succeed(sure))

        assert.deepStrictEqual(yield* repositories.runs.updates, [])
        assert.deepStrictEqual(
          Arr.map(logs, (line) => Struct.pick(line, ['level', 'message'])),
          [{ level: 'Warn', message: 'run failed' }],
        )
        assert.instanceOf(logs[0]?.error, RunStartedError)
      }).pipe(Effect.provide([layerChatTest(repositories.mocks), logger]))
    })

    it.effect.each<{
      readonly name: string
      readonly read: Effect.Effect<Run, RunNotFoundError>
      readonly end: RunFinishedError | RunNotFoundError
    }>([
      {
        end: new RunFinishedError({ id: completedRun.id, status: 'completed' }),
        name: 'found completed',
        read: Effect.succeed(completedRun),
      },
      {
        end: new RunNotFoundError({ id: queuedRun.id }),
        name: 'not found',
        read: Effect.fail(new RunNotFoundError({ id: queuedRun.id })),
      },
    ])('of a Run $name asks no work and writes nothing, skipped by $end._tag', ({ end, read }) => {
      const { logs, layer: logger } = recordLogs()
      const getRun = Spy.effect((_where: RunWhere) => read)
      const repositories = flowRepositories({ getRun })
      const work = Spy.effect((_run: StartedRun) => Effect.succeed(sure))
      return Effect.gen(function* () {
        yield* handleWith(work)

        assert.deepStrictEqual(yield* ranWith(getRun), [
          { chatId, id: queuedRun.id, userId: owner },
        ])
        assert.deepStrictEqual(yield* ranWith(work), [])
        assert.deepStrictEqual(yield* repositories.runs.updates, [])
        assert.deepStrictEqual(yield* repositories.messages.inserts, [])
        assert.deepStrictEqual(
          Arr.map(logs, (line) => Struct.pick(line, ['level', 'message'])),
          [{ level: 'Info', message: 'run skipped' }],
        )
        assertSchemaEquals(Schema.Union([RunFinishedError, RunNotFoundError]), logs[0]?.error, end)
      }).pipe(Effect.provide([layerChatTest(repositories.mocks), logger]))
    })

    it.effect.each<{
      readonly name: string
      readonly again: Effect.Effect<Run, RunNotFoundError>
      readonly end: RunFinishedError | RunNotFoundError
    }>([
      {
        again: Effect.succeed(cancelledRun),
        end: new RunFinishedError({ id: queuedRun.id, status: 'cancelled' }),
        name: 'its user cancelled',
      },
      {
        again: Effect.fail(new RunNotFoundError({ id: queuedRun.id })),
        end: new RunNotFoundError({ id: queuedRun.id }),
        name: 'deleted with its chat',
      },
    ])(
      'of a Run $name while it worked writes neither the reply, the compaction nor the Run, skipped by $end._tag',
      ({ again, end }) => {
        const { logs, layer: logger } = recordLogs()
        const repositories = flowRepositories({
          getRun: readInTurn(Effect.succeed(queuedRun), again),
        })
        return Effect.gen(function* () {
          yield* handleWith(() => Effect.succeed(sureCompacted))

          assert.deepStrictEqual(runMoves(yield* repositories.runs.updates), ['queued → started'])
          assert.deepStrictEqual(yield* repositories.chats.updates, [])
          assert.deepStrictEqual(yield* repositories.messages.inserts, [])
          assert.deepStrictEqual(
            Arr.map(logs, (line) => Struct.pick(line, ['level', 'message'])),
            [{ level: 'Info', message: 'run skipped' }],
          )
          assertSchemaEquals(
            Schema.Union([RunFinishedError, RunNotFoundError]),
            logs[0]?.error,
            end,
          )
        }).pipe(Effect.provide([layerChatTest(repositories.mocks), logger]))
      },
    )

    it.effect.each<{
      readonly name: string
      readonly again: Effect.Effect<Run, RunNotFoundError>
    }>([
      { again: Effect.succeed(cancelledRun), name: 'cancelled' },
      { again: Effect.fail(new RunNotFoundError({ id: queuedRun.id })), name: 'deleted' },
    ])('of a Run $name as it works ends the work after 2 seconds, writing nothing', ({ again }) => {
      const { logs, layer: logger } = recordLogs()
      const repositories = flowRepositories({
        getRun: readInTurn(Effect.succeed(queuedRun), again),
      })
      return Effect.gen(function* () {
        const running = yield* Effect.forkChild(handleWith(() => Effect.never))
        yield* TestClock.adjust('2 seconds')
        yield* Fiber.join(running)

        assert.deepStrictEqual(runMoves(yield* repositories.runs.updates), ['queued → started'])
        assert.deepStrictEqual(yield* repositories.messages.inserts, [])
        assert.deepStrictEqual(logs, [{ annotations: {}, level: 'Info', message: 'run skipped' }])
      }).pipe(Effect.provide([layerChatTest(repositories.mocks), logger]))
    })

    it.effect.each<{
      readonly name: string
      readonly ended: Run
      readonly work: Effect.Effect<never, string>
    }>([
      { ended: cancelledRun, name: 'fails', work: Effect.fail('no answer') },
      { ended: failedRun, name: 'dies', work: Effect.die(providerExploded) },
      { ended: cancelledRun, name: 'is interrupted', work: Effect.interrupt },
    ])('whose work $name once its Run is $ended.status fails no Run', ({ ended, work }) => {
      const repositories = flowRepositories({
        getRun: readInTurn(Effect.succeed(queuedRun), Effect.succeed(ended)),
      })
      return Effect.gen(function* () {
        yield* handleWith(() => work).pipe(Effect.exit)

        assert.deepStrictEqual(runMoves(yield* repositories.runs.updates), ['queued → started'])
      }).pipe(Effect.provide(layerChatTest(repositories.mocks)))
    })

    it.effect(
      'dies on a completed write to a Run a rival ended since its read, failing no Run',
      () => {
        const rival = rivalWriter()
        const repositories = flowRepositories({
          getRun: readInTurn(
            Effect.succeed(queuedRun),
            rival.finishes.pipe(Effect.as(startedRun)),
            Effect.succeed(cancelledRun),
          ),
          guard: rival.guard,
        })
        return Effect.gen(function* () {
          const exit = yield* handleWith(() => Effect.succeed(sure)).pipe(Effect.exit)

          assert.deepStrictEqual(defectsOf(exit), [rivalMoved])
          assert.deepStrictEqual(runMoves(yield* repositories.runs.updates), ['queued → started'])
        }).pipe(Effect.provide(layerChatTest(repositories.mocks)))
      },
    )

    it.effect(
      "losing its started write to a rival delivery dies, leaving the rival's Run to it",
      () => {
        const repositories = flowRepositories()
        // The rival started the Run right after this delivery read it queued.
        const update = Spy.effect((_run: unknown) => Effect.die(rivalMoved))
        const work = Spy.effect((_run: StartedRun) => Effect.succeed(sure))
        return Effect.gen(function* () {
          const exit = yield* handleWith(work).pipe(Effect.exit)

          assert.deepStrictEqual(defectsOf(exit), [rivalMoved])
          assert.lengthOf(yield* ranWith(update), 1)
          assert.deepStrictEqual(yield* ranWith(work), [])
        }).pipe(
          Effect.provide(
            layerChatTest({ ...repositories.mocks, runs: { ...repositories.mocks.runs, update } }),
          ),
        )
      },
    )

    it.effect(
      "a failed Run's event delivered again while its retry is answered is skipped, and the retry completes",
      () => {
        const held = holdCall()
        // The retry's Run, the failed one's of the second delivery, the retry's once answered.
        const found = readInTurn(
          Effect.succeed(retriedRun),
          Effect.succeed(failedRun),
          Effect.succeed(new StartedRun({ ...retriedRun, status: 'started' })),
        )
        const getRun = Spy.effect((_where: RunWhere) => found())
        const repositories = flowRepositories({ getRun })
        const work = Spy.effect((_run: StartedRun) => held.hold.pipe(Effect.as(sure)))
        return Effect.gen(function* () {
          const flow = yield* ReplyRunFlow

          const answering = yield* flow.withHandle(eventOf(retriedRun), work).pipe(Effect.forkChild)
          yield* held.reached
          yield* flow.withHandle(eventOf(failedRun), work)
          yield* held.release
          yield* Fiber.join(answering)

          const updates = yield* repositories.runs.updates
          assert.lengthOf(yield* ranWith(work), 1)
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
        }).pipe(Effect.provide(layerChatTest(repositories.mocks)))
      },
    )
  })
})
