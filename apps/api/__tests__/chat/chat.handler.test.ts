import { assert, describe, it } from '@effect/vitest'
import { Array as Arr, Effect, Option, Schema } from 'effect'
import { HttpBody, HttpClient } from 'effect/http'

import {
  Chat,
  ChatNotFoundError,
  Message,
  MessageNotFoundError,
  Run,
  RunActiveError,
  RunNotFoundError,
  RunNotRetryableError,
} from '@app-template/application/chat'
import { chat, firstMessage, owner, queuedRun } from '@app-template/application/chat/testing'
import { RequestInvalidError } from '@app-template/application/http-api'
import { IdentityUnknownError } from '@app-template/application/identity'
import type {
  ChatEntitySelectWhere,
  MessageColumns,
  MessageEntityWhere,
  RunEntitySelectWhere,
} from '@app-template/kernel/data'
import { SchemaCodec } from '@app-template/packages/schema'
import { assertSchemaEquals } from '@app-template/packages/testing'

import {
  ApiClient,
  type ApiRepositoryMocks,
  layerApiTest,
  ownerCookie,
  signedIn,
} from '#testing/api.test-layer'

/** An api where `owner` is signed in, over the stores `mocks` give. */
const asOwner = (mocks: ApiRepositoryMocks = {}) =>
  layerApiTest({ users: signedIn, ...mocks }, ownerCookie)

/** Reads that return the value given as their one row. */
const reads = {
  chat: (value: Chat) => () => SchemaCodec.encode(Chat)(value).pipe(Effect.asSome),
  message: (value: Message) => () => SchemaCodec.encode(Message)(value).pipe(Effect.asSome),
  run: (value: Run) => () => SchemaCodec.encode(Run)(value).pipe(Effect.asSome),
}

const hello = { text: 'Hello' }

const refusedRun = new Run({
  ...queuedRun,
  status: 'failed',
  failure: Option.some({ cause: 'stop_reason refusal' }),
})

const failedChat = new Chat({ ...chat, run: Option.some(refusedRun) })

const busyChat = new Chat({ ...chat, run: Option.some(queuedRun) })

const getJson = Effect.fnUntraced(function* (url: string) {
  const http = yield* HttpClient.HttpClient
  const response = yield* http.get(url)
  return yield* response.json
})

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
    }).pipe(Effect.provide(layerApiTest({ users: { selectOne: () => Effect.succeedNone } }))),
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

  it.effect('POST /chats/:chatId/messages is 202 with the user message and its queued Run', () => {
    const asked: Array<MessageColumns> = []
    return Effect.gen(function* () {
      const api = yield* ApiClient

      const [message, response] = yield* api.chats.ask({
        params: { chatId: chat.id },
        payload: hello,
        responseMode: 'decoded-and-response',
      })

      assert.strictEqual(response.status, 202)
      assert.deepInclude(message, { chatId: chat.id, author: 'user', text: 'Hello' })
      assert.deepInclude(Option.getOrThrow(message.run), {
        userMessageId: message.id,
        status: 'queued',
        assistantMessageId: Option.none(),
      })
      assert.deepStrictEqual(
        Arr.map(asked, ({ id, author, text }) => ({ id, author, text })),
        [{ id: message.id, author: 'user', text: 'Hello' }],
      )
    }).pipe(
      Effect.provide(
        asOwner({
          chats: { selectOne: reads.chat(chat) },
          messages: {
            insert: (message) =>
              Effect.sync(() => {
                asked.push(message)
              }),
          },
          runs: { insert: () => Effect.void },
        }),
      ),
    )
  })

  it.effect('POST /chats/:chatId/runs after a failed Run is 202 with a queued Run', () =>
    Effect.gen(function* () {
      const api = yield* ApiClient

      const [retried, response] = yield* api.chats.retryRun({
        params: { chatId: chat.id },
        responseMode: 'decoded-and-response',
      })

      assert.strictEqual(response.status, 202)
      assert.deepInclude(retried, { status: 'queued', userMessageId: firstMessage.id })
    }).pipe(
      Effect.provide(
        asOwner({
          chats: { selectOne: reads.chat(failedChat) },
          runs: { insert: () => Effect.void },
        }),
      ),
    ),
  )

  it.effect('POST /chats/:chatId/messages on a busy chat is 409 RunActiveError', () =>
    Effect.gen(function* () {
      const http = yield* HttpClient.HttpClient

      const response = yield* http.post(`/chats/${chat.id}/messages`, {
        body: HttpBody.jsonUnsafe(hello),
      })

      assert.strictEqual(response.status, 409)
      assertSchemaEquals(
        RunActiveError,
        yield* response.json.pipe(
          Effect.flatMap((body) => Schema.decodeUnknownEffect(RunActiveError)(body)),
        ),
        new RunActiveError({ id: queuedRun.id }),
      )
    }).pipe(Effect.provide(asOwner({ chats: { selectOne: reads.chat(busyChat) } }))),
  )

  it.effect(
    'POST /chats/:chatId/runs while the newest Run is in work is 409 RunNotRetryableError',
    () =>
      Effect.gen(function* () {
        const http = yield* HttpClient.HttpClient

        const response = yield* http.post(`/chats/${chat.id}/runs`)

        assert.strictEqual(response.status, 409)
        assertSchemaEquals(
          RunNotRetryableError,
          yield* response.json.pipe(
            Effect.flatMap((body) => Schema.decodeUnknownEffect(RunNotRetryableError)(body)),
          ),
          new RunNotRetryableError(),
        )
      }).pipe(Effect.provide(asOwner({ chats: { selectOne: reads.chat(busyChat) } }))),
  )

  it.effect('GET /chats/:chatId/messages lists a message with its failed Run', () =>
    Effect.gen(function* () {
      const api = yield* ApiClient

      const listed = yield* api.chats
        .listMessages({ params: { chatId: chat.id } })
        .pipe(Effect.head)
      const wire = yield* getJson(`/chats/${chat.id}/messages`)

      assert.deepInclude(listed, { id: firstMessage.id, author: 'user' })
      assert.deepInclude(Option.getOrThrow(listed.run), { id: refusedRun.id, status: 'failed' })
      assert.notNestedProperty(wire, '[0].run.failure')
    }).pipe(
      Effect.provide(
        asOwner({
          chats: { selectOne: reads.chat(chat) },
          messages: {
            selectMany: () =>
              SchemaCodec.encode(Message)(
                new Message({ ...firstMessage, run: Option.some(refusedRun) }),
              ).pipe(Effect.map((row) => Arr.of(row))),
          },
        }),
      ),
    ),
  )

  it.effect(
    'GET /chats/:chatId/messages reads the chat for the signed-in user, then its messages',
    () => {
      const wheres: Array<ChatEntitySelectWhere | MessageEntityWhere> = []
      const record = (where: ChatEntitySelectWhere | MessageEntityWhere) =>
        Effect.sync(() => {
          wheres.push(where)
        })
      return Effect.gen(function* () {
        const api = yield* ApiClient

        yield* api.chats.listMessages({ params: { chatId: chat.id } })

        assert.deepStrictEqual(wheres, [{ id: chat.id, userId: owner }, { chatId: chat.id }])
      }).pipe(
        Effect.provide(
          asOwner({
            chats: { selectOne: (where) => record(where).pipe(Effect.andThen(reads.chat(chat))) },
            messages: { selectMany: (where) => record(where).pipe(Effect.as([])) },
          }),
        ),
      )
    },
  )

  it.effect('a title or a text holding U+0000 is 400 before the store is asked', () =>
    Effect.gen(function* () {
      const http = yield* HttpClient.HttpClient

      const renamed = yield* http.patch(`/chats/${chat.id}`, {
        body: HttpBody.jsonUnsafe({ title: 'a\u0000b' }),
      })
      const asked = yield* http.post(`/chats/${chat.id}/messages`, {
        body: HttpBody.jsonUnsafe({ text: 'a\u0000b' }),
      })

      assert.deepStrictEqual([renamed.status, asked.status], [400, 400])
    }).pipe(Effect.provide(asOwner())),
  )

  it.effect(
    'a chat the store finds none of for the user is 404 ChatNotFoundError, with its messages',
    () =>
      Effect.gen(function* () {
        const http = yield* HttpClient.HttpClient

        const responses = yield* Effect.forEach(
          [`/chats/${chat.id}`, `/chats/${chat.id}/messages`],
          (url) => http.get(url),
        )

        yield* Effect.forEach(responses, (response) =>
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
        )
      }).pipe(Effect.provide(asOwner({ chats: { selectOne: () => Effect.succeedNone } }))),
  )

  it.effect(
    'a message or Run the store finds none of for the user is 404 MessageNotFoundError or RunNotFoundError',
    () => {
      const wheres: Array<MessageEntityWhere | RunEntitySelectWhere> = []
      const findsNone = (where: MessageEntityWhere | RunEntitySelectWhere) =>
        Effect.sync(() => {
          wheres.push(where)
        }).pipe(Effect.as(Option.none()))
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
          asOwner({ messages: { selectOne: findsNone }, runs: { selectOne: findsNone } }),
        ),
      )
    },
  )

  it.effect('a failed Run reaches the wire by its status alone, its chat by its state', () =>
    Effect.gen(function* () {
      const [wire, chatWire] = yield* Effect.forEach(
        [`/chats/${chat.id}/runs/${refusedRun.id}`, `/chats/${chat.id}`],
        (path) => getJson(path),
      )

      assert.deepInclude(wire, { status: 'failed', assistantMessageId: null })
      assert.notProperty(wire, 'failure')
      assert.deepInclude(chatWire, { state: 'failed' })
      assert.notProperty(chatWire, 'status')
      assert.notProperty(chatWire, 'run')
    }).pipe(
      Effect.provide(
        asOwner({
          chats: { selectOne: reads.chat(failedChat) },
          runs: { selectOne: reads.run(refusedRun) },
        }),
      ),
    ),
  )
})
