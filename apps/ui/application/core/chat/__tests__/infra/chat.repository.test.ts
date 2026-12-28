import { assert, describe, it } from '@effect/vitest'
import { Effect, Layer, Schema } from 'effect'
import { HttpClientError } from 'effect/http'

import {
  answerDown,
  answerJson,
  type ApiAnswer,
  scriptApi,
} from '@app-template/ui-kernel/api-client/testing'
import { IdentityUnknownError } from '@app-template/ui/identity/domain'

import {
  AskRefusedError,
  LlmUsageGlobalBudgetReachedError,
  LlmUsageLimitReachedError,
  RunLimitReachedError,
} from '#chat/domain/ask/ask.model'
import { ChatNotFoundError } from '#chat/domain/chat/chat.model'
import { RunActiveError } from '#chat/domain/run/run.model'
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

const renewsAt = '2026-12-28T20:00:00.000Z'

const identityUnknown = {
  answer: answerJson({ _tag: 'IdentityUnknownError' }, 401),
  refusal: new IdentityUnknownError(),
}
const chatNotFound = {
  answer: answerJson({ _tag: 'ChatNotFoundError', id: chatId }, 404),
  refusal: new ChatNotFoundError({ id: chatId }),
}
/** The api's refusals of a question in any chat, each beside the interface's own. */
const askRefusals = [
  identityUnknown,
  {
    answer: answerJson({ _tag: 'LlmUsageGlobalBudgetReachedError', renewsAt }, 429),
    refusal: new LlmUsageGlobalBudgetReachedError(),
  },
  {
    answer: answerJson({ _tag: 'LlmUsageLimitReachedError', renewsAt }, 429),
    refusal: new LlmUsageLimitReachedError(),
  },
  {
    answer: answerJson({ _tag: 'RunLimitReachedError', userId: apiChat.userId }, 429),
    refusal: new RunLimitReachedError(),
  },
]

const encodeRefusal = Schema.encodeUnknownEffect(
  Schema.Union([AskRefusedError, IdentityUnknownError]),
)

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

    it.effect.each(askRefusals)(
      "ends the api's $refusal._tag in the interface's own",
      ({ answer, refusal }) =>
        Effect.gen(function* () {
          const chats = yield* ChatRepository

          const error = yield* Effect.flip(chats.create({ text: firstQuestion }))

          assert.strictEqual(error.constructor, refusal.constructor)
          assert.deepStrictEqual(yield* encodeRefusal(error), yield* encodeRefusal(refusal))
        }).pipe(Effect.provide(layerChatRepositoryTest({ 'POST /chats': [answer] }))),
    )
  })

  describe('askMessage', () => {
    it.effect('asks in the chat and answers the question with the status of its Run', () => {
      const { answer, sent } = recordBody(answerJson(apiFirstMessageAt('queued'), 202))
      return Effect.gen(function* () {
        const chats = yield* ChatRepository

        const asked = yield* chats.askMessage({ chatId, text: firstQuestion })

        assert.deepStrictEqual(asked, firstMessage)
        assert.deepStrictEqual(yield* sent, { text: firstQuestion })
      }).pipe(Effect.provide(layerChatRepositoryTest({ [`POST ${messagesPath}`]: [answer] })))
    })

    it.effect.each([
      ...askRefusals,
      chatNotFound,
      {
        answer: answerJson({ _tag: 'RunActiveError', id: apiChat.run.id }, 409),
        refusal: new RunActiveError({ chatId }),
      },
    ])("ends the api's $refusal._tag in the interface's own", ({ answer, refusal }) =>
      Effect.gen(function* () {
        const chats = yield* ChatRepository

        const error = yield* Effect.flip(chats.askMessage({ chatId, text: firstQuestion }))

        assert.strictEqual(error.constructor, refusal.constructor)
        assert.deepStrictEqual(yield* encodeRefusal(error), yield* encodeRefusal(refusal))
      }).pipe(Effect.provide(layerChatRepositoryTest({ [`POST ${messagesPath}`]: [answer] }))),
    )
  })

  describe('listMessages', () => {
    it.effect("answers the messages in the api's order, a user's with the status of its Run", () =>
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

    it.effect.each([identityUnknown, chatNotFound])(
      "ends the api's $refusal._tag in the interface's own",
      ({ answer, refusal }) =>
        Effect.gen(function* () {
          const chats = yield* ChatRepository

          const error = yield* Effect.flip(chats.listMessages({ chatId }))

          assert.strictEqual(error.constructor, refusal.constructor)
          assert.deepStrictEqual(yield* encodeRefusal(error), yield* encodeRefusal(refusal))
        }).pipe(Effect.provide(layerChatRepositoryTest({ [`GET ${messagesPath}`]: [answer] }))),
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
