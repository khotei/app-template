import { assert, describe, it } from '@effect/vitest'
import { Array as Arr, Effect, Layer, Struct } from 'effect'

import { ChatTitleGenerator } from '@app-template/application/chat'
import { ChatNotFoundError, MessageNotFoundError } from '@app-template/application/chat/domain'
import { ChatInitialized } from '@app-template/application/chat/queues'
import { chatId, firstMessage, owner } from '@app-template/application/chat/testing'
import { LlmError } from '@app-template/kernel/llm/model'
import { assertSchemaEquals, recordLogs } from '@app-template/packages/testing'

import { ChatInitializedHandler } from '#queues/chat/chat-initialized.handler'

const chatInitialized = new ChatInitialized({ messageId: firstMessage.id, chatId, userId: owner })

const title = ChatInitializedHandler.handle(chatInitialized)

/** The title generator answering every title with `answer`. */
const titlingWith = (
  answer: Effect.Effect<void, MessageNotFoundError | ChatNotFoundError | LlmError>,
) => Layer.mock(ChatTitleGenerator, { title: () => answer })

describe('ChatInitializedHandler.handle', () => {
  it.effect("asks the title of the event's message, its chat and its user", () => {
    const asked: Array<unknown> = []
    return Effect.gen(function* () {
      yield* title

      assert.deepStrictEqual(asked, [{ id: firstMessage.id, chatId, userId: owner }])
    }).pipe(
      Effect.provide(
        Layer.mock(ChatTitleGenerator, {
          title: (where) => Effect.sync(() => void asked.push(where)),
        }),
      ),
    )
  })

  it.effect('skips a chat gone or titled meanwhile, and logs it', () => {
    const error = new ChatNotFoundError({ id: chatId })
    const { logs, layer: logger } = recordLogs()
    return Effect.gen(function* () {
      yield* title

      assert.deepStrictEqual(
        Arr.map(logs, (line) => Struct.pick(line, ['level', 'message'])),
        [{ level: 'Info', message: 'title skipped' }],
      )
      assertSchemaEquals(ChatNotFoundError, logs[0]?.error, error)
    }).pipe(Effect.provide([titlingWith(Effect.fail(error)), logger]))
  })

  it.effect('skips a message not found, and logs it', () => {
    const error = new MessageNotFoundError({ id: firstMessage.id })
    const { logs, layer: logger } = recordLogs()
    return Effect.gen(function* () {
      yield* title

      assert.deepStrictEqual(
        Arr.map(logs, (line) => Struct.pick(line, ['level', 'message'])),
        [{ level: 'Info', message: 'title skipped' }],
      )
      assertSchemaEquals(MessageNotFoundError, logs[0]?.error, error)
    }).pipe(Effect.provide([titlingWith(Effect.fail(error)), logger]))
  })

  it.effect("leaves the chat untitled and logs the LlmError with the event's ids", () => {
    const error = new LlmError({ message: '529 overloaded' })
    const { logs, layer: logger } = recordLogs('messageId', 'chatId', 'userId')
    return Effect.gen(function* () {
      yield* title

      assert.deepStrictEqual(
        Arr.map(logs, (line) => Struct.pick(line, ['level', 'message', 'annotations'])),
        [
          {
            level: 'Warn',
            message: 'title skipped',
            annotations: { messageId: firstMessage.id, chatId, userId: owner },
          },
        ],
      )
      assert.strictEqual(logs[0]?.error, error)
    }).pipe(Effect.provide([titlingWith(Effect.fail(error)), logger]))
  })
})
