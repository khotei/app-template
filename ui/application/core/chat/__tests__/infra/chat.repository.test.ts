import { assert, describe, it } from '@effect/vitest'
import { Effect, Layer, Schema } from 'effect'
import { HttpClientError } from 'effect/http'

import {
  answerDown,
  answerJson,
  type ApiAnswer,
  scriptApi,
} from '@app-template/ui-kernel/api-client/testing'

import { UiMessage } from '#chat/domain/message/message.model'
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

/** The fields an interface shows: encoding drops the others the api's answer holds. */
const encodeMessages = Schema.encodeEffect(Schema.Array(UiMessage))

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
    it.effect('asks in the chat and answers the question with its Run', () => {
      const { answer, sent } = recordBody(answerJson(apiFirstMessageAt('queued'), 202))
      return Effect.gen(function* () {
        const chats = yield* ChatRepository

        const asked = yield* chats.askMessage({ chatId, text: firstQuestion })

        assert.deepStrictEqual(
          yield* encodeMessages([asked]),
          yield* encodeMessages([firstMessage]),
        )
        assert.deepStrictEqual(yield* sent, { text: firstQuestion })
      }).pipe(Effect.provide(layerChatRepositoryTest({ [`POST ${messagesPath}`]: [answer] })))
    })
  })

  describe('listMessages', () => {
    it.effect("answers the messages in the api's order, each with its Run", () =>
      Effect.gen(function* () {
        const chats = yield* ChatRepository

        const messages = yield* chats.listMessages({ chatId })

        assert.deepStrictEqual(
          yield* encodeMessages(messages),
          yield* encodeMessages(repliedMessages),
        )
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
