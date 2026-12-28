import { assert, describe, it, layer } from '@effect/vitest'
import { Array as Arr, Duration, Effect, Option, Ref, Schedule } from 'effect'

import { ChatNotFoundError } from '@app-template/application/chat/domain'
import { UserMessageCreatedQueue } from '@app-template/application/chat/queues'
import { ApiRun } from '@app-template/application/public/rest-api'
import {
  ApiClient,
  recognition,
  StrangerApiClient,
} from '@app-template/application/public/rest-api/testing'
import { LlmUsageLimit, LlmUsageLimitReachedError } from '@app-template/application/usage/domain'
import { buildAnthropicAnswer, buildAnthropicRefusal } from '@app-template/kernel/llm/testing'
import { assertSchemaEquals } from '@app-template/packages/testing'

import { layerStandTest, scriptedAnswers } from '#testing/stand.test-layer'

/**
 * The worker moves a Run and a chat apart from the api, so a case reads them again until they
 * show, as the browser's polling does.
 */
const pollSchedule = Schedule.spaced('100 millis')

const pollTimeout = Duration.seconds(15)

/**
 * What a case that polls the worker more than once, or over a stand of its own, may take, in
 * milliseconds: past the stand's start and its polls' time together, so a poll that runs out
 * reports itself before vitest ends the case. One poll over the shared stand fits vitest's limit.
 */
const caseTimeout = 60_000

/** Past what a chat's title costs and below what its reply does: only a reply's bill reaches it. */
const replySpendLimit = LlmUsageLimit.make(50_000)

/** Whether a Run is finished, so a poll of it stops. */
const isFinished = ApiRun.match({
  completed: () => true,
  failed: () => true,
  queued: () => false,
  started: () => false,
})

describe('the journey over both app layers', { concurrent: false }, () => {
  layer(layerStandTest(), { excludeTestServices: true, timeout: '60 seconds' })((it) => {
    it.effect(
      "a new user's chat is created with its first message, answered and titled by the worker, its next ask is answered, and a reload lists every message",
      () =>
        Effect.gen(function* () {
          const api = yield* ApiClient
          const user = yield* api.identity.recognise(recognition)
          const chat = yield* api.chats.create({ payload: { message: { text: 'Hello' } } })
          const first = yield* Effect.fromOption(chat.run)
          const finished = yield* api.chats
            .getRun({ params: { chatId: chat.id, runId: first.id } })
            .pipe(
              Effect.repeat({ schedule: pollSchedule, until: (run) => isFinished(run) }),
              Effect.timeout(pollTimeout),
            )
          const titled = yield* api.chats
            .get({ params: { chatId: chat.id } })
            .pipe(
              Effect.repeat({ schedule: pollSchedule, until: (read) => Option.isSome(read.title) }),
              Effect.timeout(pollTimeout),
            )

          const asked = yield* api.chats.askMessage({
            params: { chatId: chat.id },
            payload: { text: 'And again?' },
          })

          yield* api.chats
            .getRun({ params: { chatId: chat.id, runId: asked.run.id } })
            .pipe(
              Effect.repeat({ schedule: pollSchedule, until: (run) => isFinished(run) }),
              Effect.timeout(pollTimeout),
            )
          const reloaded = yield* api.chats.listMessages({ params: { chatId: chat.id } })
          assert.strictEqual(chat.userId, user.userId)
          assert.strictEqual(finished.status, 'completed')
          assert.deepStrictEqual(titled.title, Option.some<string>(scriptedAnswers.title))
          assert.deepStrictEqual(titled.run, Option.some(finished))
          assert.deepStrictEqual(
            Arr.map(reloaded, ({ author, run, text }) => ({ author, runId: run.id, text })),
            [
              { author: 'user', runId: first.id, text: 'Hello' },
              { author: 'assistant', runId: first.id, text: scriptedAnswers.reply },
              { author: 'user', runId: asked.run.id, text: 'And again?' },
              { author: 'assistant', runId: asked.run.id, text: scriptedAnswers.reply },
            ],
          )
        }),
      caseTimeout,
    )

    it.effect("another user's delete of a chat is ChatNotFoundError and removes nothing", () =>
      Effect.gen(function* () {
        const api = yield* ApiClient
        const stranger = yield* StrangerApiClient
        yield* api.identity.recognise(recognition)
        yield* stranger.identity.recognise(recognition)
        const chat = yield* api.chats.create({ payload: { message: { text: 'Hello' } } })

        const refused = yield* stranger.chats
          .delete({ params: { chatId: chat.id } })
          .pipe(Effect.flip)

        // By its id alone: the worker answers and titles the chat meanwhile.
        const kept = yield* api.chats.get({ params: { chatId: chat.id } })
        assertSchemaEquals(ChatNotFoundError, refused, new ChatNotFoundError({ id: chat.id }))
        assert.strictEqual(kept.id, chat.id)
      }),
    )
  })
})

// Each case takes a stand of its own, whose fault or limit it sets.
describe('a fault or a limit one process meets, through the api', () => {
  it.live(
    'a chat whose reply the language model refused is answered once its user retries',
    () => {
      const isRefusing = Ref.makeUnsafe(true)
      const respondToReply = Ref.get(isRefusing).pipe(
        Effect.map((refusing) =>
          refusing ? buildAnthropicRefusal() : buildAnthropicAnswer(scriptedAnswers.reply),
        ),
      )
      return Effect.gen(function* () {
        const api = yield* ApiClient
        yield* api.identity.recognise(recognition)
        const chat = yield* api.chats.create({ payload: { message: { text: 'Hello' } } })
        const first = yield* Effect.fromOption(chat.run)
        const failed = yield* api.chats
          .getRun({ params: { chatId: chat.id, runId: first.id } })
          .pipe(
            Effect.repeat({ schedule: pollSchedule, until: (run) => isFinished(run) }),
            Effect.timeout(pollTimeout),
          )
        yield* Ref.set(isRefusing, false)

        const retried = yield* api.chats.retryMessage({ params: { chatId: chat.id } })

        const finished = yield* api.chats
          .getRun({ params: { chatId: chat.id, runId: retried.id } })
          .pipe(
            Effect.repeat({ schedule: pollSchedule, until: (run) => isFinished(run) }),
            Effect.timeout(pollTimeout),
          )
        const reloaded = yield* api.chats.listMessages({ params: { chatId: chat.id } })
        assert.strictEqual(failed.status, 'failed')
        assert.strictEqual(finished.status, 'completed')
        assert.deepStrictEqual(
          Arr.map(reloaded, ({ author, run }) => ({ author, runId: run.id })),
          [
            { author: 'user', runId: retried.id },
            { author: 'assistant', runId: retried.id },
          ],
        )
      }).pipe(Effect.provide(layerStandTest({ respondToReply })))
    },
    caseTimeout,
  )

  it.live("a create whose message's event the queue refuses is answered with its Run failed", () =>
    Effect.gen(function* () {
      const api = yield* ApiClient
      yield* api.identity.recognise(recognition)

      const chat = yield* api.chats.create({ payload: { message: { text: 'Hello' } } })

      const run = yield* Effect.fromOption(chat.run)
      const reloaded = yield* api.chats.get({ params: { chatId: chat.id } })
      assert.strictEqual(run.status, 'failed')
      assert.deepStrictEqual(reloaded.run, Option.some(run))
    }).pipe(Effect.provide(layerStandTest({ refusedQueue: UserMessageCreatedQueue.queueName }))),
  )

  it.live(
    'a user whose reply reached their spend limit is refused the next ask',
    () =>
      Effect.gen(function* () {
        const api = yield* ApiClient
        yield* api.identity.recognise(recognition)
        const chat = yield* api.chats.create({ payload: { message: { text: 'Hello' } } })
        const first = yield* Effect.fromOption(chat.run)
        yield* api.chats
          .getRun({ params: { chatId: chat.id, runId: first.id } })
          .pipe(
            Effect.repeat({ schedule: pollSchedule, until: (run) => isFinished(run) }),
            Effect.timeout(pollTimeout),
          )

        const refused = yield* api.chats
          .askMessage({ params: { chatId: chat.id }, payload: { text: 'And again?' } })
          .pipe(Effect.flip)

        const reloaded = yield* api.chats.listMessages({ params: { chatId: chat.id } })
        assert.instanceOf(refused, LlmUsageLimitReachedError)
        assertSchemaEquals(
          LlmUsageLimitReachedError,
          refused,
          new LlmUsageLimitReachedError({ renewsAt: refused.renewsAt }),
        )
        assert.deepStrictEqual(
          Arr.map(reloaded, ({ text }) => text),
          ['Hello', scriptedAnswers.reply],
        )
      }).pipe(Effect.provide(layerStandTest({ userLlmUsageLimit: replySpendLimit }))),
    caseTimeout,
  )
})
