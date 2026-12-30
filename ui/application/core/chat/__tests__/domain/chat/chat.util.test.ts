import { assert, describe, it } from '@effect/vitest'
import { Effect, Exit, Schema } from 'effect'

import { ApiClient } from '@app-template/ui-kernel/api-client'
import { answerJson, scriptApi } from '@app-template/ui-kernel/api-client/testing'

import { ChatId } from '#chat/domain/chat/chat.util'
import { apiChat } from '#testing/chat/chat-api.test-fixture'
import { chatId, firstQuestion } from '#testing/chat/chat.test-fixture'

describe('ChatId', () => {
  it.effect.each([
    { id: chatId, isTaken: true, name: 'takes a UUID' },
    { id: chatId.slice(1), isTaken: false, name: 'refuses one cut short' },
    { id: 'abc', isTaken: false, name: 'refuses any other text' },
  ])("$name, as the api's contract does", ({ id, isTaken }) =>
    Effect.gen(function* () {
      const { chats } = yield* ApiClient

      const isTakenHere = Schema.is(ChatId)(id)
      // An id the contract refuses fails the answer that holds it.
      const made = yield* Effect.exit(
        chats.create({ payload: { message: { text: firstQuestion } } }),
      )

      assert.deepStrictEqual(
        { contract: Exit.isSuccess(made), here: isTakenHere },
        { contract: isTaken, here: isTaken },
      )
    }).pipe(
      Effect.provide(scriptApi({ 'POST /chats': [answerJson({ ...apiChat, id }, 201)] }).layer),
    ),
  )
})
