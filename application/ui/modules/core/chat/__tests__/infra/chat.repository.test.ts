import { assert, describe, it } from '@effect/vitest'
import { DateTime, Effect, Layer, Option } from 'effect'
import { HttpClientError } from 'effect/http'

import type { RunStatus } from '@app-template/domain/chat'

import { answerDown, answerJson, type ApiAnswer, scriptApi } from '#api-client/testing'
import { ChatRepository } from '#chat/infra/chat.repository'
import {
  apiChat,
  apiFirstMessageAt,
  apiSureMessage,
  messagesPath,
} from '#testing/chat/chat-api.test-fixture'
import {
  chatId,
  firstMessage,
  firstQuestion,
  repliedMessages,
  untitledChat,
} from '#testing/chat/chat.test-fixture'

/** A recorder of the one call `answer` answers: `sent` is its body. */
const recordBody = (answer: ApiAnswer) => {
  const { promise, resolve } = Promise.withResolvers<unknown>()

  return {
    answer: async (request: Request) => {
      resolve(await request.json())
      return answer(request)
    },
    sent: Effect.promise(() => promise),
  }
}

/** A recorder of the one call `answer` answers: `sent` is its URL's search. */
const recordSearch = (answer: ApiAnswer) => {
  const { promise, resolve } = Promise.withResolvers<string>()

  return {
    answer: (request: Request) => {
      resolve(new URL(request.url).search)
      return answer(request)
    },
    sent: Effect.promise(() => promise),
  }
}

/** When a case reads a chat, by its clock. */
const readAt = DateTime.makeUnsafe(0)

const untitledChatAt = (status: RunStatus) => ({ ...untitledChat, run: Option.some({ status }) })

const layerChatRepositoryTest = (answers: Parameters<typeof scriptApi>[0]) =>
  ChatRepository.layer.pipe(Layer.provide(scriptApi(answers).layer))

describe('ChatRepository', () => {
  describe('create', () => {
    it.effect('makes a chat of its first question and answers its id', () => {
      const { answer, sent } = recordBody(answerJson(apiChat, 201))
      return Effect.gen(function* () {
        const chats = yield* ChatRepository

        const made = yield* chats.create({ text: firstQuestion })

        assert.strictEqual(made, chatId)
        assert.deepStrictEqual(yield* sent, { message: { text: firstQuestion } })
      }).pipe(Effect.provide(layerChatRepositoryTest({ 'POST /chats': [answer] })))
    })
  })

  describe('askMessage', () => {
    it.effect('asks in the chat and answers the question, of the fields a screen shows', () => {
      const { answer, sent } = recordBody(answerJson(apiFirstMessageAt('queued'), 202))
      return Effect.gen(function* () {
        const chats = yield* ChatRepository

        const asked = yield* chats.askMessage({ chatId, text: firstQuestion })

        assert.deepStrictEqual(asked, firstMessage)
        assert.deepStrictEqual(yield* sent, { text: firstQuestion })
      }).pipe(Effect.provide(layerChatRepositoryTest({ [`POST ${messagesPath}`]: [answer] })))
    })
  })

  describe('get', () => {
    it.effect('answers the chat, of the fields a screen shows, and when it was read', () =>
      Effect.gen(function* () {
        const chats = yield* ChatRepository

        const chat = yield* chats.get({ id: chatId })

        assert.deepStrictEqual(chat, { ...untitledChatAt('queued'), readAt })
      }).pipe(
        Effect.provide(
          layerChatRepositoryTest({ [`GET /chats/${chatId}`]: [answerJson(apiChat)] }),
        ),
      ),
    )
  })

  describe('list', () => {
    it.effect.each([
      { name: 'the first page', search: '', where: {} },
      {
        name: 'the page at a cursor',
        search: `?cursor=${chatId}`,
        where: { cursor: chatId },
      },
    ])('answers $name, each chat with when it was read', ({ search, where }) => {
      const { answer, sent } = recordSearch(answerJson({ items: [apiChat], nextCursor: chatId }))
      return Effect.gen(function* () {
        const chats = yield* ChatRepository

        const page = yield* chats.list(where)

        assert.deepStrictEqual(page, {
          items: [{ ...untitledChatAt('queued'), readAt }],
          nextCursor: Option.some(chatId),
        })
        assert.strictEqual(yield* sent, search)
      }).pipe(Effect.provide(layerChatRepositoryTest({ 'GET /chats': [answer] })))
    })
  })

  describe('listMessages', () => {
    it.effect("answers the messages in the api's order, of the fields a screen shows", () =>
      Effect.gen(function* () {
        const chats = yield* ChatRepository

        const messages = yield* chats.listMessages({ chatId })

        assert.deepStrictEqual(messages, repliedMessages)
      }).pipe(
        Effect.provide(
          layerChatRepositoryTest({
            [`GET ${messagesPath}`]: [answerJson([apiFirstMessageAt('completed'), apiSureMessage])],
          }),
        ),
      ),
    )

    it.effect("passes a failure of the api's client on as it is", () =>
      Effect.gen(function* () {
        const chats = yield* ChatRepository

        const error = yield* Effect.flip(chats.listMessages({ chatId }))

        assert.instanceOf(error, HttpClientError.HttpClientError)
        assert.deepStrictEqual(
          { reason: error.reason._tag, status: error.response?.status },
          { reason: 'DecodeError', status: 503 },
        )
      }).pipe(Effect.provide(layerChatRepositoryTest({ [`GET ${messagesPath}`]: [answerDown] }))),
    )
  })
})
