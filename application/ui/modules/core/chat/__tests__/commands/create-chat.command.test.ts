import { assert, describe, it } from '@effect/vitest'
import { Effect, Layer } from 'effect'
import { Query, Renderer } from 'effect/ui'

import { answerJson, recordBody, scriptApi } from '#api-client/testing'
import { CreateChat } from '#chat/commands/create-chat.command'
import { apiChat, firstQuestion } from '#chat/testing'

describe('CreateChat', () => {
  it.effect('makes a chat of its first question', () => {
    const { answer, sent } = recordBody(answerJson(apiChat, 201))
    const CreateChatTest = CreateChat.layer.pipe(
      Layer.provide(scriptApi({ 'POST /chats': [answer] }).layer),
      Layer.merge(Query.layer()),
      Layer.merge(Layer.mock(Renderer.Refs, {})),
    )
    return Effect.gen(function* () {
      const create = yield* CreateChat

      yield* create({ text: firstQuestion })

      assert.deepStrictEqual(yield* sent, { message: { text: firstQuestion } })
    }).pipe(Effect.provide(CreateChatTest))
  })
})
