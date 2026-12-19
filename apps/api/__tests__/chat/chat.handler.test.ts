import { assert, describe, it } from '@effect/vitest'
import { Array as Arr, DateTime, Effect, Option, Schema } from 'effect'
import { HttpBody, HttpClient } from 'effect/http'

import {
  Chat,
  ChatNotFoundError,
  ChatTitle,
  Message,
  MessageNotFoundError,
  Run,
  RunActiveError,
  RunLimitReachedError,
  RunNotFoundError,
  RunNotRetryableError,
} from '@app-template/application/chat/domain'
import { chat, firstMessage, owner, queuedRun } from '@app-template/application/chat/testing'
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

const refusedRun = new Run({
  ...queuedRun,
  status: 'failed',
  failure: Option.some({ cause: 'stop_reason refusal' }),
})

const failedChat = new Chat({ ...chat, run: Option.some(refusedRun) })

const asked = new Message({ ...firstMessage, text: 'Hello', run: Option.some(queuedRun) })

const limitRenewsAt = '2026-12-16T10:00:00.000Z'

const budgetRenewsAt = '2026-12-17T00:00:00.000Z'

const limitReached = new LlmUsageLimitReachedError({
  renewsAt: DateTime.makeUnsafe(limitRenewsAt),
})

const budgetReached = new LlmUsageGlobalBudgetReachedError({
  renewsAt: DateTime.makeUnsafe(budgetRenewsAt),
})

const runLimitReached = new RunLimitReachedError({ userId: owner })

/** The owner's chat, as the controller reads it before an ask or a retry. */
const ownersChat = { getOne: () => Effect.succeed(chat) } satisfies ApiServiceMocks['userChats']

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
  ])('a payload with $name is 400 RequestInvalidError naming the field', ({ text }) =>
    Effect.gen(function* () {
      const http = yield* HttpClient.HttpClient

      const response = yield* http.post(`/chats/${chat.id}/messages`, {
        body: HttpBody.jsonUnsafe({ text }),
      })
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
    "POST /chats/:chatId/messages reads the user's chat, then asks it, and is 202 with the message and its Run",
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
        assert.deepInclude(message, { id: asked.id, author: 'user', text: 'Hello' })
        assert.deepStrictEqual(calls, [
          { method: 'getOne', where: { id: chat.id, userId: owner } },
          { method: 'ask', chatId: chat.id, text: 'Hello' },
        ])
      }).pipe(
        Effect.provide(
          asOwner({
            userChats: {
              getOne: (where) =>
                Effect.sync(() => void calls.push({ method: 'getOne', where })).pipe(
                  Effect.as(chat),
                ),
            },
            messager: {
              ask: (read, text) =>
                Effect.sync(() => void calls.push({ method: 'ask', chatId: read.id, text })).pipe(
                  Effect.as(asked),
                ),
            },
          }),
        ),
      )
    },
  )

  it.effect(
    "POST /chats/:chatId/runs reads the user's chat, then retries it, and is 202 with the Run its retry queues",
    () => {
      const calls: Array<unknown> = []
      return Effect.gen(function* () {
        const api = yield* ApiClient

        const [retried, response] = yield* api.chats.retryRun({
          params: { chatId: chat.id },
          responseMode: 'decoded-and-response',
        })

        assert.strictEqual(response.status, 202)
        assert.deepInclude(retried, { status: 'queued', userMessageId: firstMessage.id })
        assert.deepStrictEqual(calls, [
          { method: 'getOne', where: { id: chat.id, userId: owner } },
          { method: 'retry', chatId: chat.id },
        ])
      }).pipe(
        Effect.provide(
          asOwner({
            userChats: {
              getOne: (where) =>
                Effect.sync(() => void calls.push({ method: 'getOne', where })).pipe(
                  Effect.as(chat),
                ),
            },
            messager: {
              retry: (read) =>
                Effect.sync(() => void calls.push({ method: 'retry', chatId: read.id })).pipe(
                  Effect.as(queuedRun),
                ),
            },
          }),
        ),
      )
    },
  )

  it.effect.each([
    {
      name: 'an ask of a busy chat is 409 RunActiveError',
      path: `/chats/${chat.id}/messages`,
      options: { body: HttpBody.jsonUnsafe(hello) },
      mocks: {
        userChats: ownersChat,
        messager: { ask: () => Effect.fail(new RunActiveError({ id: queuedRun.id })) },
      } satisfies ApiServiceMocks,
      status: 409,
      wire: { _tag: 'RunActiveError', id: queuedRun.id },
    },
    {
      name: "a retry of a chat the user has not is 404 ChatNotFoundError, before the user's limits",
      path: `/chats/${chat.id}/runs`,
      options: {},
      mocks: {
        userChats: { getOne: () => Effect.fail(new ChatNotFoundError({ id: chat.id })) },
        messager: { retry: () => Effect.fail(limitReached) },
      } satisfies ApiServiceMocks,
      status: 404,
      wire: { _tag: 'ChatNotFoundError', id: chat.id },
    },
    {
      name: 'a retry while the newest Run is in work is 409 RunNotRetryableError',
      path: `/chats/${chat.id}/runs`,
      options: {},
      mocks: {
        userChats: ownersChat,
        messager: { retry: () => Effect.fail(new RunNotRetryableError()) },
      } satisfies ApiServiceMocks,
      status: 409,
      wire: { _tag: 'RunNotRetryableError' },
    },
    {
      name: 'an ask past the limit is 429 LlmUsageLimitReachedError',
      path: `/chats/${chat.id}/messages`,
      options: { body: HttpBody.jsonUnsafe(hello) },
      mocks: {
        userChats: ownersChat,
        messager: { ask: () => Effect.fail(limitReached) },
      } satisfies ApiServiceMocks,
      status: 429,
      wire: { _tag: 'LlmUsageLimitReachedError', renewsAt: limitRenewsAt },
    },
    {
      name: 'a retry past the limit is 429 LlmUsageLimitReachedError',
      path: `/chats/${chat.id}/runs`,
      options: {},
      mocks: {
        userChats: ownersChat,
        messager: { retry: () => Effect.fail(limitReached) },
      } satisfies ApiServiceMocks,
      status: 429,
      wire: { _tag: 'LlmUsageLimitReachedError', renewsAt: limitRenewsAt },
    },
    {
      name: 'an ask past the global budget is 429 LlmUsageGlobalBudgetReachedError',
      path: `/chats/${chat.id}/messages`,
      options: { body: HttpBody.jsonUnsafe(hello) },
      mocks: {
        userChats: ownersChat,
        messager: { ask: () => Effect.fail(budgetReached) },
      } satisfies ApiServiceMocks,
      status: 429,
      wire: { _tag: 'LlmUsageGlobalBudgetReachedError', renewsAt: budgetRenewsAt },
    },
    {
      name: 'a retry past the global budget is 429 LlmUsageGlobalBudgetReachedError',
      path: `/chats/${chat.id}/runs`,
      options: {},
      mocks: {
        userChats: ownersChat,
        messager: { retry: () => Effect.fail(budgetReached) },
      } satisfies ApiServiceMocks,
      status: 429,
      wire: { _tag: 'LlmUsageGlobalBudgetReachedError', renewsAt: budgetRenewsAt },
    },
    {
      name: 'an ask past the active Runs limit is 429 RunLimitReachedError',
      path: `/chats/${chat.id}/messages`,
      options: { body: HttpBody.jsonUnsafe(hello) },
      mocks: {
        userChats: ownersChat,
        messager: { ask: () => Effect.fail(runLimitReached) },
      } satisfies ApiServiceMocks,
      status: 429,
      wire: { _tag: 'RunLimitReachedError', userId: owner },
    },
    {
      name: 'a retry past the active Runs limit is 429 RunLimitReachedError',
      path: `/chats/${chat.id}/runs`,
      options: {},
      mocks: {
        userChats: ownersChat,
        messager: { retry: () => Effect.fail(runLimitReached) },
      } satisfies ApiServiceMocks,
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
      Effect.provide(
        asOwner({ userChats: ownersChat, messager: { ask: () => Effect.fail(limitReached) } }),
      ),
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

        assert.deepInclude(listed, { id: firstMessage.id, author: 'user' })
        assert.deepInclude(Option.getOrThrow(listed.run), { id: refusedRun.id, status: 'failed' })
        assert.notNestedProperty(wire, '[0].run.failure')
        assert.deepStrictEqual(wheres[0], { chatId: chat.id, userId: owner })
      }).pipe(
        Effect.provide(
          asOwner({
            userChats: {
              getMessages: (where) =>
                Effect.sync(() => void wheres.push(where)).pipe(
                  Effect.as([new Message({ ...firstMessage, run: Option.some(refusedRun) })]),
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

      assert.deepStrictEqual(calls, [{ where: { id: chat.id, userId: owner }, title }])
      assert.deepStrictEqual(renamed.title, Option.some(title))
    }).pipe(
      Effect.provide(
        asOwner({
          userChats: {
            rename: (where, title) =>
              Effect.sync(() => void calls.push({ where, title })).pipe(
                Effect.as(new Chat({ ...chat, title: Option.some(title) })),
              ),
          },
        }),
      ),
    )
  })

  it.effect.each([
    {
      name: 'PATCH /chats/:chatId with a title',
      method: 'patch',
      path: `/chats/${chat.id}`,
      body: { title: 'a\u0000b' },
    },
    {
      name: 'POST /chats/:chatId/messages with a text',
      method: 'post',
      path: `/chats/${chat.id}/messages`,
      body: { text: 'a\u0000b' },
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
            getOne: () => Effect.fail(new ChatNotFoundError({ id: chat.id })),
            getMessages: () => Effect.fail(new ChatNotFoundError({ id: chat.id })),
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
          { id: firstMessage.id, chatId: chat.id, userId: owner },
          { id: queuedRun.id, chatId: chat.id, userId: owner },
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

  it.effect('a failed Run reaches the wire by its status alone, its chat by its state', () =>
    Effect.gen(function* () {
      const http = yield* HttpClient.HttpClient

      const [wire, chatWire] = yield* Effect.forEach(
        [`/chats/${chat.id}/runs/${refusedRun.id}`, `/chats/${chat.id}`],
        (path) => http.get(path).pipe(Effect.flatMap((response) => response.json)),
      )

      assert.deepInclude(wire, { status: 'failed', assistantMessageId: null })
      assert.notProperty(wire, 'failure')
      assert.deepInclude(chatWire, { state: 'failed' })
      assert.notProperty(chatWire, 'status')
      assert.notProperty(chatWire, 'run')
    }).pipe(
      Effect.provide(
        asOwner({
          userChats: {
            getOne: () => Effect.succeed(failedChat),
            getRun: () => Effect.succeed(refusedRun),
          },
        }),
      ),
    ),
  )
})
