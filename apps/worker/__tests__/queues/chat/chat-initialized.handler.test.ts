import { assert, describe, it } from '@effect/vitest'
import { assertEquals } from '@effect/vitest/utils'
import { Array as Arr, Effect } from 'effect'

import { ChatInitialized, ChatTitle, Message } from '@app-template/application/chat'
import {
  chatId,
  firstMessage,
  layerChatTest,
  owner,
  recordChatAssistant,
} from '@app-template/application/chat/testing'
import { LlmError } from '@app-template/kernel/llm/model'
import { SchemaCodec } from '@app-template/packages/schema'
import { recordLogs } from '@app-template/packages/testing'

import { ChatInitializedHandler } from '#worker/queues/chat/chat-initialized.handler'

/** A message read that finds `firstMessage`. */
const selectsFirstMessage = () => SchemaCodec.encode(Message)(firstMessage).pipe(Effect.asSome)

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
      assert.propertyVal(logs[0]?.[2], 'message', `no chat ${chatId} of the user`)
    }).pipe(
      Effect.provide([
        layerChatTest(
          {
            messages: { selectOne: selectsFirstMessage },
            chats: { selectOne: () => Effect.succeedNone },
          },
          { assistant: assistant.layer },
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
      assert.propertyVal(logs[0]?.[2], 'message', `no message ${firstMessage.id} in the chat`)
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

      assert.deepStrictEqual(logs, [
        ['Warn', 'title skipped', firstMessage.id, chatId, owner, error],
      ])
    }).pipe(
      Effect.provide([
        layerChatTest(
          { messages: { selectOne: selectsFirstMessage } },
          { assistant: assistant.layer },
        ),
        logger,
      ]),
    )
  })
})
