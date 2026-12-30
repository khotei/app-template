import { assert, describe, it } from '@effect/vitest'
import { Effect, Layer } from 'effect'
import { Renderer } from 'effect/ui'
import { TestQuery } from 'effect/ui/testing'

import { ChatRepository } from '@app-template/ui/chat'
import type { UiMessage } from '@app-template/ui/chat/domain'
import {
  chatId,
  repliedMessages,
  secondMessage,
  secondQuestion,
} from '@app-template/ui/chat/testing'

import { AskMessage } from '#chat/commands/ask-message.command'
import { ListMessages } from '#chat/queries/list-messages.query'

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
})
