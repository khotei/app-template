import { assert, describe, it } from '@effect/vitest'
import { Effect, Layer } from 'effect'
import { Spy } from 'effect/testing'
import { Query, Renderer } from 'effect/ui'
import { TestHost } from 'effect/ui/testing'

import { CreateChat } from '#chat/commands/create-chat.command'
import { ChatRepository } from '#chat/infra/chat.repository'
import { chatId, firstQuestion, olderChat, titledChatPage } from '#chat/testing'
import {
  ChatsScreen,
  ChatsScreenMessage,
  layerChatsScreenTest,
} from '#testing/chat/chats-screen.test-util'

const CreateChatTest = CreateChat.layerNoDeps.pipe(
  Layer.provide(Layer.mock(ChatRepository, { create: () => Effect.succeed(chatId) })),
  Layer.merge(Query.layer()),
  Layer.merge(Layer.mock(Renderer.Refs, {})),
)

describe('CreateChat', () => {
  it.effect('answers the id of the chat the question made', () =>
    Effect.gen(function* () {
      const create = yield* CreateChat

      const made = yield* create({ text: firstQuestion })

      assert.strictEqual(made, chatId)
    }).pipe(Effect.provide(CreateChatTest)),
  )

  it.effect(
    'has the list of chats, and each chat read by itself, read again after the chat is made',
    () => {
      const get = Spy.effect((_chat: unknown) => Effect.succeed(olderChat))
      const list = Spy.effect((_page: unknown) => Effect.succeed(titledChatPage))
      return Effect.gen(function* () {
        const screen = yield* TestHost.mount(ChatsScreen, {})
        yield* TestHost.settle

        screen.send(ChatsScreenMessage.ClickedCreate())
        yield* TestHost.settle

        assert.deepStrictEqual(
          { chat: Spy.runs(get).length, list: Spy.runs(list).length },
          { chat: 2, list: 2 },
        )
      }).pipe(
        Effect.provide(layerChatsScreenTest({ create: () => Effect.succeed(chatId), get, list })),
      )
    },
  )
})
