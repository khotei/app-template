import { assert, describe, it } from '@effect/vitest'
import { Array as Arr, Effect, Layer } from 'effect'
import { Renderer } from 'effect/ui'
import { TestHost, TestQuery } from 'effect/ui/testing'

import { chatId, firstMessage, sureMessage } from '@app-template/domain/chat/testing'

import { answerJson, scriptApi, unreached } from '#api-client/testing'
import { AskMessage } from '#chat/commands/ask-message.command'
import { ListMessages } from '#chat/queries/list-messages.query'
import {
  answerPageAt,
  apiFirstMessageAt,
  apiMessagePage,
  apiSecondMessage,
  apiSureMessage,
  apiTitledChatAt,
  messagesPath,
  messagesRead,
  secondMessage,
  secondQuestion,
} from '#chat/testing'
import {
  ChatsScreen,
  ChatsScreenMessage,
  layerChatsScreenTest,
} from '#testing/chat/chats-screen.test-util'

const apiRepliedMessages = [apiSureMessage, apiFirstMessageAt('completed')]
const answerAsked = answerJson(apiSecondMessage, 202)
const answerPage = answerPageAt('completed')

const layerAskMessageTest = (api: ReturnType<typeof scriptApi>['layer']) =>
  Layer.merge(AskMessage.layer, ListMessages.layer).pipe(
    Layer.provide(api),
    Layer.provideMerge(TestQuery.layer()),
    Layer.merge(Layer.mock(Renderer.Refs, {})),
  )

describe('AskMessage', () => {
  it.effect('sends the question to its chat', () => {
    const { bodies, layer } = scriptApi({ [`POST ${messagesPath}`]: [answerAsked] })
    return Effect.gen(function* () {
      const ask = yield* AskMessage

      yield* ask({ chatId, text: secondQuestion })

      assert.deepStrictEqual(yield* bodies, [{ text: secondQuestion }])
    }).pipe(Effect.provide(layerAskMessageTest(layer)))
  })

  it.effect.each([
    { messages: apiRepliedMessages, name: 'over the messages last read' },
    {
      messages: [apiSecondMessage, ...apiRepliedMessages],
      name: 'once, where a read already holds it',
    },
  ])('answers the question the api took $name', ({ messages }) => {
    const { layer } = scriptApi({
      [messagesRead]: [answerJson(apiMessagePage(messages))],
      [`POST ${messagesPath}`]: [answerAsked],
    })
    return Effect.gen(function* () {
      const ask = yield* AskMessage
      yield* ListMessages.get({ chatId })

      const asked = yield* ask({ chatId, text: secondQuestion })

      assert.deepStrictEqual(
        Arr.map(asked.items, ({ id }) => id),
        [secondMessage.id, sureMessage.id, firstMessage.id],
      )
    }).pipe(Effect.provide(layerAskMessageTest(layer)))
  })

  it.effect.each([
    { answer: answerAsked, name: 'the api took' },
    { answer: unreached, name: 'whose answer was lost, which it may have taken' },
  ])('has the list of chats read again after an ask $name', ({ answer }) => {
    const { calls, layer } = scriptApi({
      'GET /chats': [answerPage, answerPage],
      [`POST ${messagesPath}`]: [answer],
    })
    return Effect.gen(function* () {
      const screen = yield* TestHost.mount(ChatsScreen, {})
      yield* TestHost.settle

      screen.send(ChatsScreenMessage.ClickedAsk())
      yield* TestHost.settle

      assert.deepStrictEqual(yield* calls, ['GET /chats', `POST ${messagesPath}`, 'GET /chats'])
    }).pipe(Effect.provide(layerChatsScreenTest(layer)))
  })

  it.effect('has the row of its chat tell of the reply to come, where the list is not read', () => {
    const chatCall = `GET /chats/${chatId}`
    const { layer } = scriptApi({
      'GET /chats': [
        answerJson({ items: [apiTitledChatAt('started')], nextCursor: null }),
        unreached,
      ],
      [chatCall]: [answerJson(apiTitledChatAt('completed')), answerJson(apiTitledChatAt('queued'))],
      [`POST ${messagesPath}`]: [answerAsked],
    })
    return Effect.gen(function* () {
      const screen = yield* TestHost.mount(ChatsScreen, {})
      yield* TestHost.settle
      const ended = screen.text()

      screen.send(ChatsScreenMessage.ClickedAsk())
      yield* TestHost.settle

      assert.deepStrictEqual({ asked: screen.text(), ended }, { asked: 'replying', ended: 'none' })
    }).pipe(Effect.provide(layerChatsScreenTest(layer)))
  })
})
