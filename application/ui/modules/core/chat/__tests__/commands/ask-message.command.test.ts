import { assert, describe, it } from '@effect/vitest'
import { Array as Arr, Effect, Layer } from 'effect'
import { Renderer } from 'effect/ui'
import { TestQuery } from 'effect/ui/testing'

import { chatId, firstMessage, sureMessage } from '@app-template/domain/chat/testing'

import { answerJson, scriptApi } from '#api-client/testing'
import { AskMessage } from '#chat/commands/ask-message.command'
import { ListMessages } from '#chat/queries/list-messages.query'
import {
  apiFirstMessageAt,
  apiMessagePage,
  apiSecondMessage,
  apiSureMessage,
  messagesPath,
  messagesRead,
  secondMessage,
  secondQuestion,
} from '#chat/testing'

const apiRepliedMessages = [apiSureMessage, apiFirstMessageAt('completed')]
const answerAsked = answerJson(apiSecondMessage, 202)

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
})
