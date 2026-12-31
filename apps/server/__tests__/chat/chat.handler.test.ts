import { assert, describe, it } from '@effect/vitest'
import { Array as Arr, DateTime, Effect, Option, Schema } from 'effect'
import { Cookies, HttpBody, HttpClient } from 'effect/http'
import { Spy } from 'effect/testing'

import { RequestInvalidError } from '@app-template/api/rest'
import { ApiClient } from '@app-template/api/rest/testing'
import {
  Chat,
  ChatNotFoundError,
  ChatTitle,
  MessageNotFoundError,
  RunActiveError,
  RunFinishedError,
  RunLimitReachedError,
  RunNotFoundError,
  RunNotRetryableError,
  UserMessage,
} from '@app-template/domain/chat'
import {
  cancelledRun,
  chat,
  completedRun,
  failedRun,
  firstMessage,
  lisbonWeekend,
  owner,
  queuedRun,
  startedRun,
  sureMessage,
  withNewest,
} from '@app-template/domain/chat/testing'
import {
  LlmUsageGlobalBudgetReachedError,
  LlmUsageLimitReachedError,
} from '@app-template/domain/usage'
import { assertSchemaEquals, ranWith } from '@app-template/packages/testing'

import {
  type ApiServiceMocks,
  layerApiTest,
  ownerCookie,
  recognised,
  unrecognised,
} from '#testing/api.test-layer'

const hello = { text: 'Hello' }

const askPath = `/chats/${chat.id}/messages`

const asked = new UserMessage({ ...firstMessage, text: 'Hello' })

/** The keys every Run serves on the wire, whatever its status. */
const runKeys = ['chatId', 'createdAt', 'id', 'status', 'updatedAt', 'userId', 'userMessageId']

/** The time of every fixture, `epoch`, on the wire. */
const servedAt = '1970-01-01T00:00:00.000Z'

const limitRenewsAt = '2026-12-16T10:00:00.000Z'

const budgetRenewsAt = '2026-12-17T00:00:00.000Z'

const limitReached = new LlmUsageLimitReachedError({
  renewsAt: DateTime.makeUnsafe(limitRenewsAt),
})

const budgetReached = new LlmUsageGlobalBudgetReachedError({
  renewsAt: DateTime.makeUnsafe(budgetRenewsAt),
})

const runLimitReached = new RunLimitReachedError({ userId: owner })

/** An api that recognises its browser as `owner`, over the services `mocks` give. */
const asOwner = (mocks: ApiServiceMocks = {}) =>
  layerApiTest({ identity: recognised, ...mocks }, ownerCookie)

describe('chats', () => {
  it.effect('GET /chats without a cookie is 401 IdentityUnknownError, setting no cookie', () =>
    Effect.gen(function* () {
      const http = yield* HttpClient.HttpClient

      const response = yield* http.get('/chats')

      assert.strictEqual(response.status, 401)
      assert.deepStrictEqual(yield* response.json, { _tag: 'IdentityUnknownError' })
      assert.isTrue(Cookies.get(response.cookies, 'user_secret').pipe(Option.isNone))
    }).pipe(Effect.provide(layerApiTest({ identity: unrecognised }))),
  )

  it.effect.each([
    { body: { text: '  ' }, issue: ['text'], method: 'post', name: 'a blank text', path: askPath },
    {
      body: { text: 'a'.repeat(20_001) },
      issue: ['text'],
      method: 'post',
      name: 'a text of 20,001 letters',
      path: askPath,
    },
    {
      body: { text: '😀'.repeat(20_001) },
      issue: ['text'],
      method: 'post',
      name: 'a text of 20,001 emoji',
      path: askPath,
    },
    {
      body: { title: 'a\u0000b' },
      issue: ['title'],
      method: 'patch',
      name: 'a title holding U+0000',
      path: `/chats/${chat.id}`,
    },
    {
      body: {},
      issue: ['message'],
      method: 'post',
      name: 'no message for a new chat',
      path: '/chats',
    },
    {
      body: { message: { text: '  ' } },
      issue: ['message', 'text'],
      method: 'post',
      name: 'a blank first message',
      path: '/chats',
    },
    {
      body: { message: hello, title: '  ' },
      issue: ['title'],
      method: 'post',
      name: 'a blank title for a new chat',
      path: '/chats',
    },
    {
      body: { message: hello, title: null },
      issue: ['title'],
      method: 'post',
      name: 'a null title for a new chat',
      path: '/chats',
    },
  ] as const)(
    'a payload with $name is 400 RequestInvalidError naming the field, before a service is asked',
    ({ body, issue, method, path }) =>
      Effect.gen(function* () {
        const http = yield* HttpClient.HttpClient

        const response = yield* http[method](path, { body: HttpBody.jsonUnsafe(body) })

        const error = yield* response.json.pipe(
          Effect.flatMap((json) => Schema.decodeUnknownEffect(RequestInvalidError)(json)),
        )
        assert.strictEqual(response.status, 400)
        assert.deepStrictEqual(
          Arr.map(error.issues, ({ path }) => path),
          [issue],
        )
      }).pipe(Effect.provide(asOwner())),
  )

  it.effect('POST /chats with no body is 400 RequestInvalidError, before a service is asked', () =>
    Effect.gen(function* () {
      const http = yield* HttpClient.HttpClient

      const response = yield* http.post('/chats')

      const error = yield* response.json.pipe(
        Effect.flatMap((json) => Schema.decodeUnknownEffect(RequestInvalidError)(json)),
      )
      assert.strictEqual(response.status, 400)
      assert.deepStrictEqual(
        Arr.map(error.issues, ({ path }) => path),
        [[]],
      )
    }).pipe(Effect.provide(asOwner())),
  )

  it.effect(
    "POST /chats/:chatId/messages asks the user's chat, and is 202 with the message and its Run",
    () => {
      const askMessage = Spy.effect((_asked: unknown) => Effect.succeed(asked))
      return Effect.gen(function* () {
        const http = yield* HttpClient.HttpClient

        const response = yield* http.post(askPath, { body: HttpBody.jsonUnsafe(hello) })

        assert.strictEqual(response.status, 202)
        const wire = yield* response.json
        const { run } = yield* Schema.decodeUnknownEffect(Schema.Struct({ run: Schema.Unknown }))(
          wire,
        )
        assert.deepInclude(wire, { author: 'user', id: asked.id, text: 'Hello' })
        assert.deepInclude(run, { id: queuedRun.id, status: 'queued' })
        assert.deepStrictEqual(yield* ranWith(askMessage), [
          { id: chat.id, text: 'Hello', userId: owner },
        ])
      }).pipe(
        Effect.provide(
          asOwner({
            userChats: { askMessage: (where, text) => askMessage({ ...where, text }) },
          }),
        ),
      )
    },
  )

  it.effect('a text of 20,000 emoji, the most the contract takes, is asked whole', () => {
    const askMessage = Spy.effect((_text: string) => Effect.succeed(asked))
    const text = '😀'.repeat(20_000)
    return Effect.gen(function* () {
      const http = yield* HttpClient.HttpClient

      const response = yield* http.post(askPath, { body: HttpBody.jsonUnsafe({ text }) })

      assert.strictEqual(response.status, 202)
      assert.deepStrictEqual(yield* ranWith(askMessage), [text])
    }).pipe(
      Effect.provide(
        asOwner({
          userChats: { askMessage: (_, text) => askMessage(text) },
        }),
      ),
    )
  })

  it.effect(
    "POST /chats/:chatId/runs retries the user's chat, and is 202 with the Run its retry queues",
    () => {
      const retryMessage = Spy.effect((_where: unknown) => Effect.succeed(queuedRun))
      return Effect.gen(function* () {
        const api = yield* ApiClient

        const [retried, response] = yield* api.chats.retryMessage({
          params: { chatId: chat.id },
          responseMode: 'decoded-and-response',
        })

        assert.strictEqual(response.status, 202)
        assert.deepInclude(retried, { status: 'queued', userMessageId: firstMessage.id })
        assert.deepStrictEqual(yield* ranWith(retryMessage), [{ id: chat.id, userId: owner }])
      }).pipe(
        Effect.provide(
          asOwner({
            userChats: { retryMessage },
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
        userChats: { createChat: () => Effect.fail(limitReached) },
      } satisfies ApiServiceMocks,
      name: 'a create past the limit is 429 LlmUsageLimitReachedError',
      options: { body: HttpBody.jsonUnsafe({ message: hello }) },
      path: '/chats',
      status: 429,
      wire: { _tag: 'LlmUsageLimitReachedError', renewsAt: limitRenewsAt },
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
        userChats: { createChat: () => Effect.fail(budgetReached) },
      } satisfies ApiServiceMocks,
      name: 'a create past the global budget is 429 LlmUsageGlobalBudgetReachedError',
      options: { body: HttpBody.jsonUnsafe({ message: hello }) },
      path: '/chats',
      status: 429,
      wire: { _tag: 'LlmUsageGlobalBudgetReachedError', renewsAt: budgetRenewsAt },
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
        userChats: { createChat: () => Effect.fail(runLimitReached) },
      } satisfies ApiServiceMocks,
      name: 'a create past the active Runs limit is 429 RunLimitReachedError',
      options: { body: HttpBody.jsonUnsafe({ message: hello }) },
      path: '/chats',
      status: 429,
      wire: { _tag: 'RunLimitReachedError', userId: owner },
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
        .askMessage({ params: { chatId: chat.id }, payload: hello })
        .pipe(Effect.flip)

      assertSchemaEquals(LlmUsageLimitReachedError, error, limitReached)
    }).pipe(
      Effect.provide(asOwner({ userChats: { askMessage: () => Effect.fail(limitReached) } })),
    ),
  )

  it.effect.each([
    {
      cursor: undefined,
      name: 'with no cursor',
      nextCursor: Option.none(),
      path: `/chats/${chat.id}/messages`,
      served: null,
    },
    {
      cursor: sureMessage.id,
      name: 'with a cursor',
      nextCursor: Option.some(firstMessage.id),
      path: `/chats/${chat.id}/messages?cursor=${sureMessage.id}`,
      served: firstMessage.id,
    },
  ])(
    "GET /chats/:chatId/messages $name is 200 with a page of the user's chat's messages, no Run's failure among them, and the next one's cursor",
    ({ cursor, nextCursor, path, served }) => {
      const listMessages = Spy.effect((_asked: unknown) =>
        Effect.succeed({
          items: [new UserMessage({ ...firstMessage, run: failedRun })],
          nextCursor,
        }),
      )
      return Effect.gen(function* () {
        const http = yield* HttpClient.HttpClient

        const response = yield* http.get(path)

        assert.strictEqual(response.status, 200)
        assert.deepStrictEqual(yield* response.json, {
          items: [
            {
              author: 'user',
              chatId: chat.id,
              createdAt: servedAt,
              id: firstMessage.id,
              run: {
                chatId: chat.id,
                createdAt: servedAt,
                id: failedRun.id,
                status: 'failed',
                updatedAt: servedAt,
                userId: owner,
                userMessageId: firstMessage.id,
              },
              text: firstMessage.text,
              userId: owner,
            },
          ],
          nextCursor: served,
        })
        assert.deepStrictEqual(yield* ranWith(listMessages), [
          { cursor, where: { id: chat.id, userId: owner } },
        ])
      }).pipe(
        Effect.provide(
          asOwner({
            userChats: { listMessages: (where, cursor) => listMessages({ cursor, where }) },
          }),
        ),
      )
    },
  )

  it.effect(
    'GET /chats/:chatId/messages/:messageId is 200 with the message and its Run, each by its own keys',
    () =>
      Effect.gen(function* () {
        const http = yield* HttpClient.HttpClient

        const response = yield* http.get(`/chats/${chat.id}/messages/${sureMessage.id}`)

        assert.strictEqual(response.status, 200)
        assert.deepStrictEqual(yield* response.json, {
          author: 'assistant',
          chatId: chat.id,
          createdAt: servedAt,
          id: sureMessage.id,
          run: {
            assistantMessageId: sureMessage.id,
            chatId: chat.id,
            createdAt: servedAt,
            id: completedRun.id,
            status: 'completed',
            updatedAt: servedAt,
            userId: owner,
            userMessageId: firstMessage.id,
          },
          text: 'Sure.',
          userId: owner,
        })
      }).pipe(
        Effect.provide(asOwner({ userChats: { getMessage: () => Effect.succeed(sureMessage) } })),
      ),
  )

  it.effect.each([
    {
      cursor: undefined,
      name: 'with no cursor',
      nextCursor: Option.none(),
      path: '/chats',
      served: null,
    },
    {
      cursor: chat.id,
      name: 'with a cursor',
      nextCursor: Option.some(chat.id),
      path: `/chats?cursor=${chat.id}`,
      served: chat.id,
    },
  ])(
    "GET /chats $name is 200 with a page of the user's chats, no context nor a Run's failure among them, and the next one's cursor",
    ({ cursor, nextCursor, path, served }) => {
      const listChats = Spy.effect((_asked: unknown) =>
        Effect.succeed({ items: [withNewest(failedRun)], nextCursor }),
      )
      return Effect.gen(function* () {
        const http = yield* HttpClient.HttpClient

        const response = yield* http.get(path)

        assert.strictEqual(response.status, 200)
        assert.deepStrictEqual(yield* response.json, {
          items: [
            {
              createdAt: servedAt,
              id: chat.id,
              run: {
                chatId: chat.id,
                createdAt: servedAt,
                id: failedRun.id,
                status: 'failed',
                updatedAt: servedAt,
                userId: owner,
                userMessageId: firstMessage.id,
              },
              title: null,
              updatedAt: servedAt,
              userId: owner,
            },
          ],
          nextCursor: served,
        })
        assert.deepStrictEqual(yield* ranWith(listChats), [{ cursor, where: { userId: owner } }])
      }).pipe(
        Effect.provide(
          asOwner({
            userChats: { listChats: (where, cursor) => listChats({ cursor, where }) },
          }),
        ),
      )
    },
  )

  it.effect.each(['/chats', `/chats/${chat.id}/messages`])(
    'GET %s with a cursor of no shape is 400 RequestInvalidError naming it, before a service is asked',
    (path) =>
      Effect.gen(function* () {
        const http = yield* HttpClient.HttpClient

        const response = yield* http.get(`${path}?cursor=abc`)

        const error = yield* response.json.pipe(
          Effect.flatMap((json) => Schema.decodeUnknownEffect(RequestInvalidError)(json)),
        )
        assert.strictEqual(response.status, 400)
        assert.deepStrictEqual(
          Arr.map(error.issues, (issue) => issue.path),
          [['cursor']],
        )
      }).pipe(Effect.provide(asOwner())),
  )

  it.effect.each([
    { body: { message: hello }, name: 'with no title', title: Option.none() },
    {
      body: { message: hello, title: ` ${lisbonWeekend} ` },
      name: 'with the title sent, trimmed,',
      title: Option.some(lisbonWeekend),
    },
  ])(
    "POST /chats $name creates the user's chat from its first message, and is 201 with its Run",
    ({ body, title }) => {
      const createChat = Spy.effect((_created: unknown) => Effect.succeed(withNewest(queuedRun)))
      return Effect.gen(function* () {
        const http = yield* HttpClient.HttpClient

        const response = yield* http.post('/chats', { body: HttpBody.jsonUnsafe(body) })

        assert.strictEqual(response.status, 201)
        assert.nestedInclude(yield* response.json, {
          id: chat.id,
          'run.id': queuedRun.id,
          'run.status': 'queued',
        })
        assert.deepStrictEqual(yield* ranWith(createChat), [
          { text: 'Hello', title, userId: owner },
        ])
      }).pipe(
        Effect.provide(
          asOwner({
            userChats: { createChat: (fields, text) => createChat({ ...fields, text }) },
          }),
        ),
      )
    },
  )

  it.effect("DELETE /chats/:chatId deletes the user's chat, and is 204", () => {
    const deleteChat = Spy.effect((_where: unknown) => Effect.void)
    return Effect.gen(function* () {
      const http = yield* HttpClient.HttpClient

      const response = yield* http.del(`/chats/${chat.id}`)

      assert.strictEqual(response.status, 204)
      assert.deepStrictEqual(yield* ranWith(deleteChat), [{ id: chat.id, userId: owner }])
    }).pipe(
      Effect.provide(
        asOwner({
          userChats: { deleteChat },
        }),
      ),
    )
  })

  it.effect("PATCH /chats/:chatId renames the user's chat to the title sent, trimmed", () => {
    const title = ChatTitle.make('Lisbon weekend')
    const renameChat = Spy.effect((_renamed: unknown) =>
      Effect.succeed(new Chat({ ...chat, title: Option.some(title) })),
    )
    return Effect.gen(function* () {
      const http = yield* HttpClient.HttpClient

      const response = yield* http.patch(`/chats/${chat.id}`, {
        body: HttpBody.jsonUnsafe({ title: ` ${title} ` }),
      })

      assert.strictEqual(response.status, 200)
      assert.deepStrictEqual(yield* ranWith(renameChat), [{ id: chat.id, title, userId: owner }])
      assert.deepInclude(yield* response.json, { title })
    }).pipe(
      Effect.provide(
        asOwner({
          userChats: { renameChat: (where, title) => renameChat({ ...where, title }) },
        }),
      ),
    )
  })

  it.effect.each([
    {
      mocks: (wheres: (where: unknown) => Effect.Effect<void>): ApiServiceMocks => ({
        userChats: {
          getChat: (where) =>
            wheres(where).pipe(
              Effect.andThen(Effect.fail(new ChatNotFoundError({ id: where.id }))),
            ),
        },
      }),
      name: 'a chat',
      path: `/chats/${chat.id}`,
      where: { id: chat.id, userId: owner },
      wire: { _tag: 'ChatNotFoundError', id: chat.id },
    },
    {
      mocks: (wheres: (where: unknown) => Effect.Effect<void>): ApiServiceMocks => ({
        userChats: {
          listMessages: (where) =>
            wheres(where).pipe(
              Effect.andThen(Effect.fail(new ChatNotFoundError({ id: where.id }))),
            ),
        },
      }),
      name: "a chat's messages, the chat",
      path: `/chats/${chat.id}/messages`,
      where: { id: chat.id, userId: owner },
      wire: { _tag: 'ChatNotFoundError', id: chat.id },
    },
    {
      mocks: (wheres: (where: unknown) => Effect.Effect<void>): ApiServiceMocks => ({
        userChats: {
          getMessage: (where) =>
            wheres(where).pipe(
              Effect.andThen(Effect.fail(new MessageNotFoundError({ id: where.id }))),
            ),
        },
      }),
      name: 'a message',
      path: `/chats/${chat.id}/messages/${firstMessage.id}`,
      where: { chatId: chat.id, id: firstMessage.id, userId: owner },
      wire: { _tag: 'MessageNotFoundError', id: firstMessage.id },
    },
    {
      mocks: (wheres: (where: unknown) => Effect.Effect<void>): ApiServiceMocks => ({
        userChats: {
          getRun: (where) =>
            wheres(where).pipe(Effect.andThen(Effect.fail(new RunNotFoundError({ id: where.id })))),
        },
      }),
      name: 'a Run',
      path: `/chats/${chat.id}/runs/${queuedRun.id}`,
      where: { chatId: chat.id, id: queuedRun.id, userId: owner },
      wire: { _tag: 'RunNotFoundError', id: queuedRun.id },
    },
  ])("$name not found among the user's is 404 $wire._tag", ({ mocks, path, where, wire }) => {
    const wheres = Spy.effect((_where: unknown) => Effect.void)
    return Effect.gen(function* () {
      const http = yield* HttpClient.HttpClient

      const response = yield* http.get(path)

      assert.strictEqual(response.status, 404)
      assert.deepStrictEqual(yield* response.json, wire)
      assert.deepStrictEqual(yield* ranWith(wheres), [where])
    }).pipe(Effect.provide(asOwner(mocks(wheres))))
  })

  it.effect(
    "POST /chats/:chatId/runs/:runId/cancel cancels the user's Run, and is 200 with it",
    () => {
      const cancelRun = Spy.effect((_where: unknown) => Effect.succeed(cancelledRun))
      return Effect.gen(function* () {
        const api = yield* ApiClient

        const [cancelled, response] = yield* api.chats.cancelRun({
          params: { chatId: chat.id, runId: queuedRun.id },
          responseMode: 'decoded-and-response',
        })

        assert.strictEqual(response.status, 200)
        assert.deepInclude(cancelled, { id: queuedRun.id, status: 'cancelled' })
        assert.deepStrictEqual(yield* ranWith(cancelRun), [
          { chatId: chat.id, id: queuedRun.id, userId: owner },
        ])
      }).pipe(Effect.provide(asOwner({ userChats: { cancelRun } })))
    },
  )

  it.effect.each([
    {
      error: new RunNotFoundError({ id: queuedRun.id }),
      status: 404,
      wire: { _tag: 'RunNotFoundError', id: queuedRun.id },
    },
    {
      error: new RunFinishedError({ id: queuedRun.id }),
      status: 409,
      wire: { _tag: 'RunFinishedError', id: queuedRun.id },
    },
  ])('a Cancel refused with $wire._tag is $status', ({ error, status, wire }) =>
    Effect.gen(function* () {
      const http = yield* HttpClient.HttpClient

      const response = yield* http.post(`/chats/${chat.id}/runs/${queuedRun.id}/cancel`)

      assert.strictEqual(response.status, status)
      assert.deepStrictEqual(yield* response.json, wire)
    }).pipe(Effect.provide(asOwner({ userChats: { cancelRun: () => Effect.fail(error) } }))),
  )

  it.effect.each([
    { keys: runKeys, run: queuedRun },
    { keys: runKeys, run: startedRun },
    { keys: [...runKeys, 'assistantMessageId'], run: completedRun },
    { keys: runKeys, run: failedRun },
    { keys: runKeys, run: cancelledRun },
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

  it.effect('a chat stored with no message reaches the wire with a null Run', () =>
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
