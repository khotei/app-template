import { assert, describe, it } from '@effect/vitest'
import { Array as Arr, Effect, Layer } from 'effect'
import { Renderer } from 'effect/ui'
import { TestQuery } from 'effect/ui/testing'

import { answerJson, recordBody, scriptApi } from '#api-client/testing'
import { AskMessage } from '#chat/commands/ask-message.command'
import { ListMessages } from '#chat/queries/list-messages.query'
import {
  apiFirstMessageAt,
  apiSecondMessage,
  apiSureMessage,
  chatId,
  firstMessage,
  messagesPath,
  secondMessage,
  secondQuestion,
  sureMessage,
} from '#chat/testing'

const apiRepliedMessages = [apiFirstMessageAt('completed'), apiSureMessage]
const answerAsked = answerJson(apiSecondMessage, 202)

const layerAskMessageTest = (answers: Parameters<typeof scriptApi>[0]) =>
  Layer.merge(AskMessage.layer, ListMessages.layer).pipe(
    Layer.provide(scriptApi(answers).layer),
    Layer.provideMerge(TestQuery.layer()),
    Layer.merge(Layer.mock(Renderer.Refs, {})),
  )

describe('AskMessage', () => {
  it.effect('sends the question to its chat', () => {
    const { answer, sent } = recordBody(answerAsked)
    return Effect.gen(function* () {
      const ask = yield* AskMessage

      yield* ask({ chatId, text: secondQuestion })

      assert.deepStrictEqual(yield* sent, { text: secondQuestion })
    }).pipe(Effect.provide(layerAskMessageTest({ [`POST ${messagesPath}`]: [answer] })))
  })

  it.effect.each([
    { messages: apiRepliedMessages, name: 'after the messages last read' },
    {
      messages: [...apiRepliedMessages, apiSecondMessage],
      name: 'once, where a read already holds it',
    },
  ])('answers the question the api took $name', ({ messages }) =>
    Effect.gen(function* () {
      const ask = yield* AskMessage
      yield* ListMessages.get({ chatId })

      const asked = yield* ask({ chatId, text: secondQuestion })

      assert.deepStrictEqual(
        Arr.map(asked, ({ id }) => id),
        [firstMessage.id, sureMessage.id, secondMessage.id],
      )
    }).pipe(
      Effect.provide(
        layerAskMessageTest({
          [`GET ${messagesPath}`]: [answerJson(messages)],
          [`POST ${messagesPath}`]: [answerAsked],
        }),
      ),
    ),
  )
})
