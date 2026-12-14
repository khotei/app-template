import { assert, describe, it } from '@effect/vitest'
import { assertEquals } from '@effect/vitest/utils'
import { Array as Arr, Effect } from 'effect'

import {
  ChatNotFoundError,
  ChatTitle,
  Message,
  MessageNotFoundError,
} from '@app-template/application/chat'
import { ChatInitialized } from '@app-template/application/chat/queues'
import {
  chatId,
  firstMessage,
  layerChatTest,
  owner,
  recordChatAssistant,
} from '@app-template/application/chat/testing'
import { recordBilledOwners } from '@app-template/application/usage/testing'
import { LlmError } from '@app-template/kernel/llm/model'
import { assertSchemaEquals, encodeRow, recordLogs } from '@app-template/packages/testing'

import { ChatInitializedHandler } from '#worker/queues/chat/chat-initialized.handler'

const lisbonWeekend = ChatTitle.make('Lisbon weekend')

const chatInitialized = new ChatInitialized({ messageId: firstMessage.id, chatId, userId: owner })

const title = ChatInitializedHandler.handle(chatInitialized)

describe('ChatInitializedHandler.handle', () => {
  it.effect('skips a chat the store finds titled or gone by the rename, and logs it', () => {
    const assistant = recordChatAssistant({ title: Effect.succeed(lisbonWeekend) })
    const { logs, layer: logger } = recordLogs()
    return Effect.gen(function* () {
      yield* title

      assert.deepStrictEqual(Arr.map(logs, Arr.take(2)), [['Info', 'title skipped']])
      assertSchemaEquals(ChatNotFoundError, logs[0]?.[2], new ChatNotFoundError({ id: chatId }))
    }).pipe(
      Effect.provide([
        layerChatTest(
          {
            messages: { selectOne: encodeRow(Message)(firstMessage) },
            chats: { selectOne: () => Effect.succeedNone },
          },
          { assistant: assistant.layer, meter: recordBilledOwners().layer },
        ),
        logger,
      ]),
    )
  })

  it.effect('skips a message the store finds none of, without asking, and logs it', () => {
    const assistant = recordChatAssistant({ title: Effect.succeed(lisbonWeekend) })
    const { logs, layer: logger } = recordLogs()
    return Effect.gen(function* () {
      yield* title

      assertEquals(yield* assistant.texts, [])
      assert.deepStrictEqual(Arr.map(logs, Arr.take(2)), [['Info', 'title skipped']])
      assertSchemaEquals(
        MessageNotFoundError,
        logs[0]?.[2],
        new MessageNotFoundError({ id: firstMessage.id }),
      )
    }).pipe(
      Effect.provide([
        layerChatTest(
          { messages: { selectOne: () => Effect.succeedNone } },
          { assistant: assistant.layer },
        ),
        logger,
      ]),
    )
  })

  it.effect("leaves the chat untitled and logs the LlmError with the event's ids", () => {
    const error = new LlmError({ message: '529 overloaded' })
    const assistant = recordChatAssistant({ title: Effect.fail(error) })
    const { logs, layer: logger } = recordLogs('messageId', 'chatId', 'userId')
    return Effect.gen(function* () {
      yield* title

      assert.deepStrictEqual(Arr.map(logs, Arr.take(5)), [
        ['Warn', 'title skipped', firstMessage.id, chatId, owner],
      ])
      const logged = logs[0]?.[5]
      assert.instanceOf(logged, LlmError)
      // `Struct.pick` finds no `message` on the error, its one field.
      assert.strictEqual(logged.message, '529 overloaded')
    }).pipe(
      Effect.provide([
        layerChatTest(
          { messages: { selectOne: encodeRow(Message)(firstMessage) } },
          { assistant: assistant.layer, meter: recordBilledOwners().layer },
        ),
        logger,
      ]),
    )
  })
})
