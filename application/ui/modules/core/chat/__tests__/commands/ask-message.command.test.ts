import { assert, describe, it } from '@effect/vitest'
import { Effect, Layer } from 'effect'
import { Spy } from 'effect/testing'
import { Renderer } from 'effect/ui'
import { TestHost, TestQuery } from 'effect/ui/testing'

import { unreachedError } from '#api-client/testing'
import { AskMessage } from '#chat/commands/ask-message.command'
import type { UiMessage } from '#chat/domain/message/message.model'
import { ChatRepository } from '#chat/infra/chat.repository'
import { ListMessages } from '#chat/queries/list-messages.query'
import {
  chatId,
  olderChat,
  repliedMessages,
  secondMessage,
  secondQuestion,
  titledChatPage,
} from '#chat/testing'
import {
  ChatsScreen,
  ChatsScreenMessage,
  layerChatsScreenTest,
} from '#testing/chat/chats-screen.test-util'

/** The Command over an api that takes `secondMessage`, and whose reads answer `messages`. */
const layerAskMessageTest = (messages: ReadonlyArray<UiMessage>) =>
  Layer.merge(AskMessage.layerNoDeps, ListMessages.layerNoDeps).pipe(
    Layer.provide(
      Layer.mock(ChatRepository, {
        askMessage: () => Effect.succeed(secondMessage),
        listMessages: () => Effect.succeed(messages),
      }),
    ),
    Layer.provideMerge(TestQuery.layer()),
    Layer.merge(Layer.mock(Renderer.Refs, {})),
  )

describe('AskMessage', () => {
  it.effect.each([
    { messages: repliedMessages, name: 'after the messages last read' },
    { messages: [...repliedMessages, secondMessage], name: 'once, where a read already holds it' },
  ])('answers the question the api took $name', ({ messages }) =>
    Effect.gen(function* () {
      const ask = yield* AskMessage
      yield* ListMessages.get({ chatId })

      const asked = yield* ask({ chatId, text: secondQuestion })

      assert.deepStrictEqual(asked, [...repliedMessages, secondMessage])
    }).pipe(Effect.provide(layerAskMessageTest(messages))),
  )

  it.effect.each([
    { asked: Effect.succeed(secondMessage), name: 'the api took' },
    { asked: Effect.fail(unreachedError), name: 'whose answer was lost, which it may have taken' },
  ])(
    'has the list of chats, and each chat read by itself, read again after an ask $name',
    ({ asked }) => {
      const get = Spy.effect((_chat: unknown) => Effect.succeed(olderChat))
      const list = Spy.effect((_page: unknown) => Effect.succeed(titledChatPage))
      return Effect.gen(function* () {
        const screen = yield* TestHost.mount(ChatsScreen, {})
        yield* TestHost.settle

        screen.send(ChatsScreenMessage.ClickedAsk())
        yield* TestHost.settle

        assert.deepStrictEqual(
          { chat: Spy.runs(get).length, list: Spy.runs(list).length },
          { chat: 2, list: 2 },
        )
      }).pipe(Effect.provide(layerChatsScreenTest({ askMessage: () => asked, get, list })))
    },
  )
})
