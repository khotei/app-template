import { assert, describe, it, layer } from '@effect/vitest'
import { Array as Arr, Duration, Effect, Option, Order, Schedule } from 'effect'
import { SqlClient } from 'effect/sql'

import { ChatNotFoundError } from '@app-template/application/chat/domain'
import { assertSchemaEquals } from '@app-template/packages/testing'
import { ApiRun } from '@app-template/rest-api'
import { ApiClient, StrangerApiClient } from '@app-template/rest-api/testing'

import { scriptedAnswers, StandTest } from '#testing/stand.test-layer'

/**
 * The worker moves a Run and a chat apart from the api, so a case reads them again until they
 * show, as the browser's polling does.
 */
const pollSchedule = Schedule.spaced('100 millis')

const pollTimeout = Duration.seconds(15)

/**
 * What a case that polls the worker twice, or polls it over a stand of its own, may take, in
 * milliseconds: past the stand's start and its polls' time together, so a poll that runs out
 * reports itself before vitest ends the case. One poll over the shared stand fits vitest's limit.
 */
const caseTimeout = 60_000

/** Whether a Run has ended, so a poll of it stops. */
const isSettled = ApiRun.match({
  completed: () => true,
  failed: () => true,
  queued: () => false,
  started: () => false,
})

describe('the journey over both app layers', { concurrent: false }, () => {
  layer(StandTest, { excludeTestServices: true, timeout: '60 seconds' })((it) => {
    it.effect(
      "a user's message is answered and titled by the worker",
      () =>
        Effect.gen(function* () {
          const api = yield* ApiClient
          yield* api.identity.recognise()
          const chat = yield* api.chats.create()

          const asked = yield* api.chats.askMessage({
            params: { chatId: chat.id },
            payload: { text: 'Hello' },
          })

          const queued = asked.run
          const settled = yield* api.chats
            .getRun({ params: { chatId: chat.id, runId: queued.id } })
            .pipe(
              Effect.repeat({ schedule: pollSchedule, until: (run) => isSettled(run) }),
              Effect.timeout(pollTimeout),
            )
          const titled = yield* api.chats
            .get({ params: { chatId: chat.id } })
            .pipe(
              Effect.repeat({ schedule: pollSchedule, until: (read) => Option.isSome(read.title) }),
              Effect.timeout(pollTimeout),
            )
          const reply = yield* ApiRun.match(settled, {
            completed: ({ assistantMessageId }) =>
              api.chats.getMessage({ params: { chatId: chat.id, messageId: assistantMessageId } }),
            failed: (run) => Effect.die(run),
            queued: (run) => Effect.die(run),
            started: (run) => Effect.die(run),
          })
          assert.strictEqual(settled.status, 'completed')
          assert.deepInclude(reply, {
            author: 'assistant',
            text: scriptedAnswers.reply.text,
          })
          assert.deepStrictEqual(titled.title, Option.some<string>(scriptedAnswers.title))
          assert.deepStrictEqual(titled.run, Option.some(settled))
        }),
      caseTimeout,
    )

    it.effect(
      "a reload after the reply lists the chat's two messages with the Run that answered",
      () =>
        Effect.gen(function* () {
          const api = yield* ApiClient
          yield* api.identity.recognise()
          const chat = yield* api.chats.create()
          const asked = yield* api.chats.askMessage({
            params: { chatId: chat.id },
            payload: { text: 'Hello' },
          })
          const queued = asked.run
          yield* api.chats
            .getRun({ params: { chatId: chat.id, runId: queued.id } })
            .pipe(
              Effect.repeat({ schedule: pollSchedule, until: (run) => isSettled(run) }),
              Effect.timeout(pollTimeout),
            )

          const reloaded = yield* api.chats.listMessages({ params: { chatId: chat.id } })

          assert.deepStrictEqual(
            Arr.map(reloaded, ({ author, run }) => ({ author, runId: run.id, status: run.status })),
            [
              { author: 'user', runId: queued.id, status: 'completed' },
              { author: 'assistant', runId: queued.id, status: 'completed' },
            ],
          )
        }),
    )

    it.effect(
      'of two concurrent asks of one chat, one is stored and the other is refused, keeping nothing',
      () =>
        Effect.gen(function* () {
          const api = yield* ApiClient
          const client = yield* SqlClient.SqlClient
          yield* api.identity.recognise()
          const chat = yield* api.chats.create()
          /*
           * The loser reads the winner's active Run (RunActiveError) or, having read none, dies on
           * the index on the active Run, which the api responds to with a bare 500: both roll it
           * back whole.
           */
          const ask = api.chats
            .askMessage({
              params: { chatId: chat.id },
              payload: { text: 'Lisbon?' },
            })
            .pipe(
              Effect.as('stored'),
              Effect.catchTag('RunActiveError', () => Effect.succeed('refused')),
              Effect.catchTag('HttpClientError', (error) =>
                Option.fromUndefinedOr(error.response).pipe(
                  Option.exists(({ status }) => status === 500),
                )
                  ? Effect.succeed('refused')
                  : Effect.fail(error),
              ),
            )

          const outcomes = yield* Effect.all([ask, ask], { concurrency: 'unbounded' })

          const messages = yield* client`select id, author from messages where chat_id = ${chat.id}`
          assert.deepStrictEqual(Arr.sort(outcomes, Order.String), ['refused', 'stored'])
          // The worker may answer the stored ask before this count, so only the user's count.
          assert.lengthOf(
            Arr.filter(messages, ({ author }) => author === 'user'),
            1,
          )
        }),
    )

    it.effect("another user's delete of a chat is ChatNotFoundError and removes nothing", () =>
      Effect.gen(function* () {
        const api = yield* ApiClient
        const stranger = yield* StrangerApiClient
        yield* api.identity.recognise()
        yield* stranger.identity.recognise()
        const chat = yield* api.chats.create()

        const refused = yield* stranger.chats
          .delete({ params: { chatId: chat.id } })
          .pipe(Effect.flip)

        assertSchemaEquals(ChatNotFoundError, refused, new ChatNotFoundError({ id: chat.id }))
        assert.deepStrictEqual(yield* api.chats.get({ params: { chatId: chat.id } }), chat)
      }),
    )
  })
})

// Each case alters the schema to make Postgres refuse a write, so it takes a stand of its own.
describe('a write Postgres refuses, through the api', () => {
  it.live('an ask whose Run is refused leaves no message and no chat change', () =>
    Effect.gen(function* () {
      const api = yield* ApiClient
      const client = yield* SqlClient.SqlClient
      yield* api.identity.recognise()
      const chat = yield* api.chats.create()
      const created = yield* api.chats.get({ params: { chatId: chat.id } })
      // The Run is the last write of an ask; all the others precede it.
      yield* client
        .unsafe(`ALTER TABLE runs ADD CONSTRAINT refuse_run CHECK (status <> 'queued')`)
        .pipe(Effect.orDie)

      const outcome = yield* api.chats
        .askMessage({
          params: { chatId: chat.id },
          payload: { text: 'Look' },
        })
        .pipe(
          Effect.as('stored'),
          // The api responds to a defect, such as a write Postgres refuses, with a bare `500`.
          Effect.catchTag('HttpClientError', (error) =>
            Option.fromUndefinedOr(error.response).pipe(
              Option.exists(({ status }) => status === 500),
            )
              ? Effect.succeed('refused')
              : Effect.fail(error),
          ),
        )

      assert.strictEqual(outcome, 'refused')
      assert.deepStrictEqual(
        yield* client`select id, author from messages where chat_id = ${chat.id}`,
        [],
      )
      assert.deepStrictEqual(yield* api.chats.get({ params: { chatId: chat.id } }), created)
    }).pipe(Effect.provide(StandTest)),
  )

  it.live(
    'a Run whose move to completed Postgres refuses ends failed with its chat and keeps no reply',
    () =>
      Effect.gen(function* () {
        const api = yield* ApiClient
        const client = yield* SqlClient.SqlClient
        yield* api.identity.recognise()
        const chat = yield* api.chats.create()
        // The Run's move to `completed` is the last write of a completion, after its reply.
        yield* client
          .unsafe(`ALTER TABLE runs ADD CONSTRAINT refuse_completed CHECK (status <> 'completed')`)
          .pipe(Effect.orDie)

        const asked = yield* api.chats.askMessage({
          params: { chatId: chat.id },
          payload: { text: 'Hello' },
        })

        const queued = asked.run
        const settled = yield* api.chats
          .getRun({ params: { chatId: chat.id, runId: queued.id } })
          .pipe(
            Effect.repeat({ schedule: pollSchedule, until: (run) => isSettled(run) }),
            Effect.timeout(pollTimeout),
          )
        const failedChat = yield* api.chats.get({ params: { chatId: chat.id } })
        assert.strictEqual(settled.status, 'failed')
        assert.deepStrictEqual(failedChat.run, Option.some(settled))
        assert.strictEqual(
          (yield* client`select id, author from messages where chat_id = ${chat.id}`).length,
          1,
        )
      }).pipe(Effect.provide(StandTest)),
    caseTimeout,
  )

  it.live(
    'a retry after a failed Run is answered by the worker, and a reload shows the reply',
    () =>
      Effect.gen(function* () {
        const api = yield* ApiClient
        const client = yield* SqlClient.SqlClient
        yield* api.identity.recognise()
        const chat = yield* api.chats.create()
        yield* client
          .unsafe(`ALTER TABLE messages ADD CONSTRAINT refuse_reply CHECK (author <> 'assistant')`)
          .pipe(Effect.orDie)
        const asked = yield* api.chats.askMessage({
          params: { chatId: chat.id },
          payload: { text: 'Hello' },
        })
        const queued = asked.run
        yield* api.chats
          .getRun({ params: { chatId: chat.id, runId: queued.id } })
          .pipe(
            Effect.repeat({ schedule: pollSchedule, until: (run) => isSettled(run) }),
            Effect.timeout(pollTimeout),
          )
        yield* client.unsafe('ALTER TABLE messages DROP CONSTRAINT refuse_reply').pipe(Effect.orDie)

        const retried = yield* api.chats.retryMessage({ params: { chatId: chat.id } })

        const settled = yield* api.chats
          .getRun({ params: { chatId: chat.id, runId: retried.id } })
          .pipe(
            Effect.repeat({ schedule: pollSchedule, until: (run) => isSettled(run) }),
            Effect.timeout(pollTimeout),
          )
        const failed = yield* api.chats.getRun({ params: { chatId: chat.id, runId: queued.id } })
        const reloaded = yield* api.chats.listMessages({ params: { chatId: chat.id } })
        assert.strictEqual(settled.status, 'completed')
        assert.strictEqual(failed.status, 'failed')
        assert.deepStrictEqual(
          Arr.map(reloaded, ({ author, run }) => ({ author, runId: run.id })),
          [
            { author: 'user', runId: retried.id },
            { author: 'assistant', runId: retried.id },
          ],
        )
      }).pipe(Effect.provide(StandTest)),
    caseTimeout,
  )

  it.live(
    'of two concurrent retries of one failed chat, one is queued and the other refused',
    () =>
      Effect.gen(function* () {
        const api = yield* ApiClient
        const client = yield* SqlClient.SqlClient
        yield* api.identity.recognise()
        const chat = yield* api.chats.create()
        yield* client
          .unsafe(`ALTER TABLE messages ADD CONSTRAINT refuse_reply CHECK (author <> 'assistant')`)
          .pipe(Effect.orDie)
        const asked = yield* api.chats.askMessage({
          params: { chatId: chat.id },
          payload: { text: 'Hello' },
        })
        const failed = yield* api.chats
          .getRun({ params: { chatId: chat.id, runId: asked.run.id } })
          .pipe(
            Effect.repeat({ schedule: pollSchedule, until: (run) => isSettled(run) }),
            Effect.timeout(pollTimeout),
          )
        // The winner's Run then ends completed, so a loser that reads it late finds no failed Run.
        yield* client.unsafe('ALTER TABLE messages DROP CONSTRAINT refuse_reply').pipe(Effect.orDie)
        /*
         * The loser reads the winner's Run (RunNotRetryableError) or, having read the failed one,
         * dies on a write: a bare 500 is any defect, so the active Runs are counted below.
         */
        const retry = api.chats.retryMessage({ params: { chatId: chat.id } }).pipe(
          Effect.as('queued'),
          Effect.catchTag('RunNotRetryableError', () => Effect.succeed('refused')),
          Effect.catchTag('HttpClientError', (error) =>
            Option.fromUndefinedOr(error.response).pipe(
              Option.exists(({ status }) => status === 500),
            )
              ? Effect.succeed('refused')
              : Effect.fail(error),
          ),
        )

        const outcomes = yield* Effect.all([retry, retry], { concurrency: 'unbounded' })

        const runs = yield* client`select id, status from runs where chat_id = ${chat.id}`
        assert.deepStrictEqual(Arr.sort(outcomes, Order.String), ['queued', 'refused'])
        /*
         * The worker may settle the queued Run before this read, so the Runs are counted: the
         * failed one and the one queued, of which at most one is still active.
         */
        assert.lengthOf(runs, 2)
        assert.deepInclude(runs, { id: failed.id, status: 'failed' })
        assert.isAtMost(
          Arr.filter(runs, ({ status }) => status === 'queued' || status === 'started').length,
          1,
        )
      }).pipe(Effect.provide(StandTest)),
    caseTimeout,
  )

  it.live(
    'a refused chat delete keeps every row',
    () =>
      Effect.gen(function* () {
        const api = yield* ApiClient
        const client = yield* SqlClient.SqlClient
        yield* api.identity.recognise()
        const chat = yield* api.chats.create()
        const asked = yield* api.chats.askMessage({
          params: { chatId: chat.id },
          payload: { text: 'Look' },
        })
        const queued = asked.run
        // The worker settles the Run and the title first, so only the delete could move a row.
        const completed = yield* api.chats
          .getRun({ params: { chatId: chat.id, runId: queued.id } })
          .pipe(
            Effect.repeat({ schedule: pollSchedule, until: (run) => isSettled(run) }),
            Effect.timeout(pollTimeout),
          )
        const settled = yield* api.chats
          .get({ params: { chatId: chat.id } })
          .pipe(
            Effect.repeat({ schedule: pollSchedule, until: (read) => Option.isSome(read.title) }),
            Effect.timeout(pollTimeout),
          )
        const stored = yield* api.chats.getMessage({
          params: { chatId: chat.id, messageId: asked.id },
        })
        /*
         * A row that references the chat without a cascade: Postgres refuses the chat's delete,
         * and the cascade it started goes back with it.
         */
        yield* client
          .unsafe('CREATE TABLE chat_holds (chat_id uuid NOT NULL REFERENCES chats (id))')
          .pipe(Effect.orDie)
        yield* Effect.orDie(client`INSERT INTO chat_holds (chat_id) VALUES (${chat.id})`)

        const outcome = yield* api.chats.delete({ params: { chatId: chat.id } }).pipe(
          Effect.as('deleted'),
          // The api responds to a defect, such as a write Postgres refuses, with a bare `500`.
          Effect.catchTag('HttpClientError', (error) =>
            Option.fromUndefinedOr(error.response).pipe(
              Option.exists(({ status }) => status === 500),
            )
              ? Effect.succeed('refused')
              : Effect.fail(error),
          ),
        )

        assert.strictEqual(outcome, 'refused')
        assert.deepStrictEqual(yield* api.chats.get({ params: { chatId: chat.id } }), settled)
        assert.deepStrictEqual(
          yield* api.chats.getMessage({
            params: { chatId: chat.id, messageId: asked.id },
          }),
          stored,
        )
        assert.deepStrictEqual(
          yield* api.chats.getRun({ params: { chatId: chat.id, runId: queued.id } }),
          completed,
        )
      }).pipe(Effect.provide(StandTest)),
    caseTimeout,
  )
})
