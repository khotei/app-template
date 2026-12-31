import { assert, describe, it } from '@effect/vitest'
import { Effect, Layer } from 'effect'
import { Query, Renderer } from 'effect/ui'
import { TestHost } from 'effect/ui/testing'

import { answerJson, scriptApi } from '#api-client/testing'
import { CreateChat } from '#chat/commands/create-chat.command'
import { apiChat, apiTitledChatAt, firstQuestion } from '#chat/testing'
import {
  ChatsScreen,
  ChatsScreenMessage,
  layerChatsScreenTest,
} from '#testing/chat/chats-screen.test-util'

const answerPage = answerJson({ items: [apiTitledChatAt('completed')], nextCursor: null })

describe('CreateChat', () => {
  it.effect('makes a chat of its first question', () => {
    const { bodies, layer } = scriptApi({ 'POST /chats': [answerJson(apiChat, 201)] })
    const CreateChatTest = CreateChat.layer.pipe(
      Layer.provide(layer),
      Layer.merge(Query.layer()),
      Layer.merge(Layer.mock(Renderer.Refs, {})),
    )
    return Effect.gen(function* () {
      const create = yield* CreateChat

      yield* create({ text: firstQuestion })

      assert.deepStrictEqual(yield* bodies, [{ message: { text: firstQuestion } }])
    }).pipe(Effect.provide(CreateChatTest))
  })

  it.effect('has the list of chats read again after the chat is made', () => {
    const { calls, layer } = scriptApi({
      'GET /chats': [answerPage, answerPage],
      'POST /chats': [answerJson(apiChat, 201)],
    })
    return Effect.gen(function* () {
      const screen = yield* TestHost.mount(ChatsScreen, {})
      yield* TestHost.settle

      screen.send(ChatsScreenMessage.ClickedCreate())
      yield* TestHost.settle

      assert.deepStrictEqual(yield* calls, ['GET /chats', 'POST /chats', 'GET /chats'])
    }).pipe(Effect.provide(layerChatsScreenTest(layer)))
  })
})
