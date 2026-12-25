import { assert, describe, it } from '@effect/vitest'
import { Array as Arr, DateTime, Effect, Option, Schema } from 'effect'
import { HttpBody, HttpClient } from 'effect/http'

import {
  Chat,
  ChatNotFoundError,
  ChatTitle,
  MessageNotFoundError,
  RunActiveError,
  RunLimitReachedError,
  RunNotFoundError,
  RunNotRetryableError,
  UserMessage,
} from '@app-template/application/chat/domain'
import {
  chat,
  completedRun,
  failedRun,
  firstMessage,
  owner,
  queuedRun,
  startedRun,
  withNewest,
} from '@app-template/application/chat/testing'
import { IdentityUnknownError } from '@app-template/application/identity/domain'
import {
  LlmUsageGlobalBudgetReachedError,
  LlmUsageLimitReachedError,
} from '@app-template/application/usage/domain'
import { assertSchemaEquals } from '@app-template/packages/testing'
import { RequestInvalidError } from '@app-template/rest-api'
import { ApiClient } from '@app-template/rest-api/testing'

import { type ApiServiceMocks, layerApiTest, ownerCookie, signedIn } from '#testing/api.test-layer'

/** An api where `owner` is signed in, over the services `mocks` give. */
const asOwner = (mocks: ApiServiceMocks = {}) =>
  layerApiTest({ identity: signedIn, ...mocks }, ownerCookie)

const hello = { text: 'Hello' }

const askPath = `/chats/${chat.id}/messages`

const asked = new UserMessage({ ...firstMessage, text: 'Hello' })

/** The keys every Run serves on the wire, whatever its status. */
const runKeys = ['chatId', 'createdAt', 'id', 'status', 'updatedAt', 'userId', 'userMessageId']

const limitRenewsAt = '2026-12-16T10:00:00.000Z'

const budgetRenewsAt = '2026-12-17T00:00:00.000Z'

const limitReached = new LlmUsageLimitReachedError({
  renewsAt: DateTime.makeUnsafe(limitRenewsAt),
})

const budgetReached = new LlmUsageGlobalBudgetReachedError({
  renewsAt: DateTime.makeUnsafe(budgetRenewsAt),
})

const runLimitReached = new RunLimitReachedError({ userId: owner })

describe('chats', () => {
  it.effect('GET /chats without a cookie is 401 IdentityUnknownError', () =>
    Effect.gen(function* () {
      const api = yield* ApiClient
      const http = yield* HttpClient.HttpClient

      const response = yield* http.get('/chats')
      const error = yield* api.chats.list().pipe(Effect.flip)

      assert.strictEqual(response.status, 401)
      assert.deepStrictEqual(yield* response.json, { _tag: 'IdentityUnknownError' })
      assertSchemaEquals(IdentityUnknownError, error, new IdentityUnknownError())
    }).pipe(
      Effect.provide(
        layerApiTest({ identity: { authenticate: () => Effect.fail(new IdentityUnknownError()) } }),
      ),
    ),
  )

  it.effect.each([
    { name: 'a text not a string', text: 1 },
    { name: 'a blank text', text: '  ' },
    { name: 'a text of 20,001 letters', text: 'a'.repeat(20_001) },
    { name: 'a text of 20,001 emoji', text: '😀'.repeat(20_001) },
  ])('a payload with $name is 400 RequestInvalidError naming the field', ({ text }) =>
    Effect.gen(function* () {
      const http = yield* HttpClient.HttpClient

      const response = yield* http.post(askPath, { body: HttpBody.jsonUnsafe({ text }) })
      const error = yield* response.json.pipe(
        Effect.flatMap((body) => Schema.decodeUnknownEffect(RequestInvalidError)(body)),
      )

      assert.strictEqual(response.status, 400)
      assert.deepStrictEqual(
        Arr.map(error.issues, ({ path }) => path),
        [['text']],
      )
    }).pipe(Effect.provide(asOwner())),
  )

  it.effect(
    "POST /chats/:chatId/messages asks the user's chat, and is 202 with the message and its Run",
    () => {
      const calls: Array<unknown> = []
      return Effect.gen(function* () {
        const api = yield* ApiClient

        const [message, response] = yield* api.chats.ask({
          params: { chatId: chat.id },
          payload: hello,
          responseMode: 'decoded-and-response',
        })

        assert.strictEqual(response.status, 202)
        assert.deepInclude(message, { author: 'user', id: asked.id, text: 'Hello' })
        assert.deepStrictEqual(calls, [{ id: chat.id, text: 'Hello', userId: owner }])
      }).pipe(
        Effect.provide(
          asOwner({
            userChats: {
              askMessage: (where, text) =>
                Effect.sync(() => void calls.push({ ...where, text })).pipe(Effect.as(asked)),
            },
          }),
        ),
      )
    },
  )

  it.effect('a text of 20,000 emoji, the most the contract takes, is asked whole', () => {
    const calls: Array<unknown> = []
    const text = '😀'.repeat(20_000)
    return Effect.gen(function* () {
      const http = yield* HttpClient.HttpClient

      const response = yield* http.post(askPath, { body: HttpBody.jsonUnsafe({ text }) })

      assert.strictEqual(response.status, 202)
      assert.deepStrictEqual(calls, [text])
    }).pipe(
      Effect.provide(
        asOwner({
          userChats: {
            askMessage: (_, text) =>
              Effect.sync(() => void calls.push(text)).pipe(Effect.as(asked)),
          },
        }),
      ),
    )
  })

  it.effect(
    "POST /chats/:chatId/runs retries the user's chat, and is 202 with the Run its retry queues",
    () => {
      const calls: Array<unknown> = []
      return Effect.gen(function* () {
        const api = yield* ApiClient

        const [retried, response] = yield* api.chats.retryMessage({
          params: { chatId: chat.id },
          responseMode: 'decoded-and-response',
        })

        assert.strictEqual(response.status, 202)
        assert.deepInclude(retried, { status: 'queued', userMessageId: firstMessage.id })
        assert.deepStrictEqual(calls, [{ id: chat.id, userId: owner }])
      }).pipe(
        Effect.provide(
          asOwner({
            userChats: {
              retryMessage: (where) =>
                Effect.sync(() => void calls.push(where)).pipe(Effect.as(queuedRun)),
            },
          }),
        ),
      )
    },
  )

  it.effect.each([
    {
      mocks: {
        userChats: { askMessage: () => Effect.fail(new RunActiveError({ id: queuedRun.id })) },
      } satisfies ApiServiceMocks,
      name: 'an ask of a busy chat is 409 RunActiveError',
      options: { body: HttpBody.jsonUnsafe(hello) },
      path: askPath,
      status: 409,
      wire: { _tag: 'RunActiveError', id: queuedRun.id },
    },
    {
      mocks: {
        userChats: { retryMessage: () => Effect.fail(new ChatNotFoundError({ id: chat.id })) },
      } satisfies ApiServiceMocks,
      name: 'a retry of a chat the user has not is 404 ChatNotFoundError',
      options: {},
      path: `/chats/${chat.id}/runs`,
      status: 404,
      wire: { _tag: 'ChatNotFoundError', id: chat.id },
    },
    {
      mocks: {
        userChats: { retryMessage: () => Effect.fail(new RunNotRetryableError()) },
      } satisfies ApiServiceMocks,
      name: 'a retry while the newest Run is in work is 409 RunNotRetryableError',
      options: {},
      path: `/chats/${chat.id}/runs`,
      status: 409,
      wire: { _tag: 'RunNotRetryableError' },
    },
    {
      mocks: {
        userChats: { askMessage: () => Effect.fail(limitReached) },
      } satisfies ApiServiceMocks,
      name: 'an ask past the limit is 429 LlmUsageLimitReachedError',
      options: { body: HttpBody.jsonUnsafe(hello) },
      path: askPath,
      status: 429,
      wire: { _tag: 'LlmUsageLimitReachedError', renewsAt: limitRenewsAt },
    },
    {
      mocks: {
        userChats: { retryMessage: () => Effect.fail(limitReached) },
      } satisfies ApiServiceMocks,
      name: 'a retry past the limit is 429 LlmUsageLimitReachedError',
      options: {},
      path: `/chats/${chat.id}/runs`,
      status: 429,
      wire: { _tag: 'LlmUsageLimitReachedError', renewsAt: limitRenewsAt },
    },
    {
      mocks: {
        userChats: { askMessage: () => Effect.fail(budgetReached) },
      } satisfies ApiServiceMocks,
      name: 'an ask past the global budget is 429 LlmUsageGlobalBudgetReachedError',
      options: { body: HttpBody.jsonUnsafe(hello) },
      path: askPath,
      status: 429,
      wire: { _tag: 'LlmUsageGlobalBudgetReachedError', renewsAt: budgetRenewsAt },
    },
    {
      mocks: {
        userChats: { retryMessage: () => Effect.fail(budgetReached) },
      } satisfies ApiServiceMocks,
      name: 'a retry past the global budget is 429 LlmUsageGlobalBudgetReachedError',
      options: {},
      path: `/chats/${chat.id}/runs`,
      status: 429,
      wire: { _tag: 'LlmUsageGlobalBudgetReachedError', renewsAt: budgetRenewsAt },
    },
    {
      mocks: {
        userChats: { askMessage: () => Effect.fail(runLimitReached) },
      } satisfies ApiServiceMocks,
      name: 'an ask past the active Runs limit is 429 RunLimitReachedError',
      options: { body: HttpBody.jsonUnsafe(hello) },
      path: askPath,
      status: 429,
      wire: { _tag: 'RunLimitReachedError', userId: owner },
    },
    {
      mocks: {
        userChats: { retryMessage: () => Effect.fail(runLimitReached) },
      } satisfies ApiServiceMocks,
      name: 'a retry past the active Runs limit is 429 RunLimitReachedError',
      options: {},
      path: `/chats/${chat.id}/runs`,
      status: 429,
      wire: { _tag: 'RunLimitReachedError', userId: owner },
    },
  ])('$name', ({ path, options, mocks, status, wire }) =>
    Effect.gen(function* () {
      const http = yield* HttpClient.HttpClient

      const response = yield* http.post(path, options)

      assert.strictEqual(response.status, status)
      assert.deepStrictEqual(yield* response.json, wire)
    }).pipe(Effect.provide(asOwner(mocks))),
  )

  it.effect("an ask past the limit reaches the api's client with the time it renews", () =>
    Effect.gen(function* () {
      const api = yield* ApiClient

      const error = yield* api.chats
        .ask({ params: { chatId: chat.id }, payload: hello })
        .pipe(Effect.flip)

      assertSchemaEquals(LlmUsageLimitReachedError, error, limitReached)
    }).pipe(
      Effect.provide(asOwner({ userChats: { askMessage: () => Effect.fail(limitReached) } })),
    ),
  )

  it.effect(
    "GET /chats/:chatId/messages lists the user's chat's messages, a failed Run by its status alone",
    () => {
      const wheres: Array<unknown> = []
      return Effect.gen(function* () {
        const api = yield* ApiClient
        const http = yield* HttpClient.HttpClient

        const listed = yield* api.chats
          .listMessages({ params: { chatId: chat.id } })
          .pipe(Effect.head)
        const wire = yield* http
          .get(`/chats/${chat.id}/messages`)
          .pipe(Effect.flatMap((response) => response.json))

        assert.deepInclude(listed, { author: 'user', id: firstMessage.id })
        assert.deepInclude(listed.run, { id: failedRun.id, status: 'failed' })
        assert.notNestedProperty(wire, '[0].run.failure')
        assert.deepStrictEqual(wheres[0], { id: chat.id, userId: owner })
      }).pipe(
        Effect.provide(
          asOwner({
            userChats: {
              listMessages: (where) =>
                Effect.sync(() => void wheres.push(where)).pipe(
                  Effect.as([new UserMessage({ ...firstMessage, run: failedRun })]),
                ),
            },
          }),
        ),
      )
    },
  )

  it.effect("PATCH /chats/:chatId renames the user's chat to the title sent", () => {
    const calls: Array<unknown> = []
    const title = ChatTitle.make('Lisbon weekend')
    return Effect.gen(function* () {
      const api = yield* ApiClient

      const renamed = yield* api.chats.rename({ params: { chatId: chat.id }, payload: { title } })

      assert.deepStrictEqual(calls, [{ id: chat.id, title, userId: owner }])
      assert.deepStrictEqual(renamed.title, Option.some(title))
    }).pipe(
      Effect.provide(
        asOwner({
          userChats: {
            renameChat: (where, title) =>
              Effect.sync(() => void calls.push({ ...where, title })).pipe(
                Effect.as(new Chat({ ...chat, title: Option.some(title) })),
              ),
          },
        }),
      ),
    )
  })

  it.effect.each([
    {
      body: { title: 'a\u0000b' },
      method: 'patch',
      name: 'PATCH /chats/:chatId with a title',
      path: `/chats/${chat.id}`,
    },
    {
      body: { text: 'a\u0000b' },
      method: 'post',
      name: 'POST /chats/:chatId/messages with a text',
      path: `/chats/${chat.id}/messages`,
    },
  ] as const)('$name holding U+0000 is 400 before a service is asked', ({ method, path, body }) =>
    Effect.gen(function* () {
      const http = yield* HttpClient.HttpClient

      const response = yield* http[method](path, { body: HttpBody.jsonUnsafe(body) })

      assert.strictEqual(response.status, 400)
    }).pipe(Effect.provide(asOwner())),
  )

  it.effect('a chat not found for the user is 404 ChatNotFoundError, with its messages', () =>
    Effect.gen(function* () {
      const http = yield* HttpClient.HttpClient

      const responses = yield* Effect.forEach(
        [`/chats/${chat.id}`, `/chats/${chat.id}/messages`],
        (url) => http.get(url),
      )

      yield* Effect.forEach(
        responses,
        (response) =>
          Effect.gen(function* () {
            assert.strictEqual(response.status, 404)
            assertSchemaEquals(
              ChatNotFoundError,
              yield* response.json.pipe(
                Effect.flatMap((body) => Schema.decodeUnknownEffect(ChatNotFoundError)(body)),
              ),
              new ChatNotFoundError({ id: chat.id }),
            )
          }),
        { discard: true },
      )
    }).pipe(
      Effect.provide(
        asOwner({
          userChats: {
            getChat: () => Effect.fail(new ChatNotFoundError({ id: chat.id })),
            listMessages: () => Effect.fail(new ChatNotFoundError({ id: chat.id })),
          },
        }),
      ),
    ),
  )

  it.effect(
    'a message or Run not found for the user is 404 MessageNotFoundError or RunNotFoundError',
    () => {
      const wheres: Array<unknown> = []
      return Effect.gen(function* () {
        const http = yield* HttpClient.HttpClient

        const message = yield* http.get(`/chats/${chat.id}/messages/${firstMessage.id}`)
        const run = yield* http.get(`/chats/${chat.id}/runs/${queuedRun.id}`)

        assert.deepStrictEqual([message.status, run.status], [404, 404])
        assertSchemaEquals(
          MessageNotFoundError,
          yield* message.json.pipe(
            Effect.flatMap((body) => Schema.decodeUnknownEffect(MessageNotFoundError)(body)),
          ),
          new MessageNotFoundError({ id: firstMessage.id }),
        )
        assertSchemaEquals(
          RunNotFoundError,
          yield* run.json.pipe(
            Effect.flatMap((body) => Schema.decodeUnknownEffect(RunNotFoundError)(body)),
          ),
          new RunNotFoundError({ where: { id: queuedRun.id } }),
        )
        assert.deepStrictEqual(wheres, [
          { chatId: chat.id, id: firstMessage.id, userId: owner },
          { chatId: chat.id, id: queuedRun.id, userId: owner },
        ])
      }).pipe(
        Effect.provide(
          asOwner({
            userChats: {
              getMessage: (where) =>
                Effect.sync(() => void wheres.push(where)).pipe(
                  Effect.andThen(Effect.fail(new MessageNotFoundError({ id: where.id }))),
                ),
              getRun: (where) =>
                Effect.sync(() => void wheres.push(where)).pipe(
                  Effect.andThen(Effect.fail(new RunNotFoundError({ where: { id: where.id } }))),
                ),
            },
          }),
        ),
      )
    },
  )

  it.effect.each([
    { keys: runKeys, run: queuedRun },
    { keys: runKeys, run: startedRun },
    { keys: [...runKeys, 'assistantMessageId'], run: completedRun },
    { keys: runKeys, run: failedRun },
  ])(
    'a $run.status Run reaches the wire by its own keys alone, never its failure or usage',
    ({ run, keys }) =>
      Effect.gen(function* () {
        const http = yield* HttpClient.HttpClient

        const wire = yield* http
          .get(`/chats/${chat.id}/runs/${run.id}`)
          .pipe(Effect.flatMap((response) => response.json))

        assert.hasAllKeys(wire, keys)
        assert.deepInclude(wire, { status: run.status })
      }).pipe(Effect.provide(asOwner({ userChats: { getRun: () => Effect.succeed(run) } }))),
  )

  it.effect(
    'a chat reaches the wire with its newest Run by its own keys, in place of a state',
    () =>
      Effect.gen(function* () {
        const http = yield* HttpClient.HttpClient

        const wire = yield* http
          .get(`/chats/${chat.id}`)
          .pipe(Effect.flatMap((response) => response.json))

        const { run } = yield* Schema.decodeUnknownEffect(Schema.Struct({ run: Schema.Unknown }))(
          wire,
        )
        assert.notProperty(wire, 'state')
        assert.hasAllKeys(run, runKeys)
        assert.deepInclude(run, { id: failedRun.id, status: 'failed' })
      }).pipe(
        Effect.provide(
          asOwner({ userChats: { getChat: () => Effect.succeed(withNewest(failedRun)) } }),
        ),
      ),
  )

  it.effect('a chat before its first ask reaches the wire with a null Run', () =>
    Effect.gen(function* () {
      const http = yield* HttpClient.HttpClient

      const wire = yield* http
        .get(`/chats/${chat.id}`)
        .pipe(Effect.flatMap((response) => response.json))

      assert.propertyVal(wire, 'run', null)
      assert.notProperty(wire, 'state')
    }).pipe(Effect.provide(asOwner({ userChats: { getChat: () => Effect.succeed(chat) } }))),
  )
})
