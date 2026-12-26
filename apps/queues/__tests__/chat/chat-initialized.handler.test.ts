import { assert, describe, it } from '@effect/vitest'
import { Array as Arr, Effect, Layer, Struct } from 'effect'
import { Spy } from 'effect/testing'

import { TitleChatUseCase } from '@app-template/application/chat'
import { ChatNotFoundError, MessageNotFoundError } from '@app-template/application/chat/domain'
import { ChatInitialized } from '@app-template/application/chat/queues'
import { chatId, firstMessage, owner } from '@app-template/application/chat/testing'
import { LlmError } from '@app-template/kernel/llm/model'
import { ranWith, recordLogs } from '@app-template/packages/testing'

import { ChatInitializedHandler } from '#queues/chat/chat-initialized.handler'

const chatInitialized = new ChatInitialized({ chatId, messageId: firstMessage.id, userId: owner })

const title = ChatInitializedHandler.handle(chatInitialized)

/** The title use case answering every title with `answer`. */
const layerTitleChatUseCaseTest = (
  answer: Effect.Effect<void, ChatNotFoundError | LlmError | MessageNotFoundError>,
) => Layer.mock(TitleChatUseCase, { title: () => answer })

describe('ChatInitializedHandler.handle', () => {
  it.effect("asks the title of the event's message, its chat and its user", () => {
    const asked = Spy.effect((_where: unknown) => Effect.void)
    return Effect.gen(function* () {
      yield* title

      assert.deepStrictEqual(yield* ranWith(asked), [
        { chatId, id: firstMessage.id, userId: owner },
      ])
    }).pipe(Effect.provide(Layer.mock(TitleChatUseCase, { title: asked })))
  })

  it.effect.each([
    {
      error: new ChatNotFoundError({ id: chatId }),
      level: 'Info',
      name: 'a chat gone or titled meanwhile',
    },
    {
      error: new MessageNotFoundError({ id: firstMessage.id }),
      level: 'Info',
      name: 'a message not found',
    },
    { error: new LlmError({ message: '529 overloaded' }), level: 'Warn', name: 'an LlmError' },
  ] as const)("skips the title on $name, logged under the event's ids", ({ error, level }) => {
    const { logs, layer: logger } = recordLogs('messageId', 'chatId', 'userId')
    return Effect.gen(function* () {
      yield* title

      assert.deepStrictEqual(
        Arr.map(logs, (line) => Struct.pick(line, ['level', 'message', 'annotations'])),
        [
          {
            annotations: { chatId, messageId: firstMessage.id, userId: owner },
            level,
            message: 'title skipped',
          },
        ],
      )
      assert.strictEqual(logs[0]?.error, error)
    }).pipe(Effect.provide([layerTitleChatUseCaseTest(Effect.fail(error)), logger]))
  })
})
