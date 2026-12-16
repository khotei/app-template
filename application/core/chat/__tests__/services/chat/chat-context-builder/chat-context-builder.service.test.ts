import { assert, describe, it } from '@effect/vitest'
import { assertEquals } from '@effect/vitest/utils'
import { Effect, Option } from 'effect'

import { LlmUsagePurpose } from '@app-template/application/usage/domain'
import { recordBilledOwners } from '@app-template/application/usage/testing'
import { SchemaCodec } from '@app-template/packages/schema'
import { encodeRow } from '@app-template/packages/testing'

import type { ChatEntitySelectWhere } from '#chat/data/chat.entity'
import type { MessageEntityWhere } from '#chat/data/message.entity'
import { Chat } from '#chat/domain/chat/chat.model'
import { Message } from '#chat/domain/message/message.model'
import { ChatContextBuilder } from '#chat/services/chat/chat-context-builder/chat-context-builder.service'
import {
  answeredBy,
  assistantMessageAt,
  assistantOverloaded,
  chat,
  firstMessage,
  owner,
  userMessageAt,
} from '#testing/chat/chat.test-fixture'
import { layerChatTest } from '#testing/chat/chat.test-layer'
import { recordChatAssistant } from '#testing/chat/chat-assistant.test-fake'

const where = { chatId: chat.id, userId: owner }

const summaryLead = 'Earlier messages of this conversation are not shown to you. A summary of them:'

const cut = new Chat({
  ...chat,
  context: Option.some({ compacted: 'A summary.', headMessageId: firstMessage.id }),
})

/** Repositories that hold `asked` and `stored`; they have no chat `update`, so a write dies on them. */
const holding = (asked: Chat, stored: ReadonlyArray<Message>) => ({
  chats: {
    selectOne: encodeRow(Chat)(asked),
  },
  messages: {
    selectMany: () => Effect.forEach(stored, (message) => SchemaCodec.encode(Message)(message)),
  },
})

// 135 tokens over 500 characters, under a limit of 150: a cut keeps a third, the last message.
const long = userMessageAt(1, 'x'.repeat(300))
const longReply = assistantMessageAt(2, 'x'.repeat(100))
const short = answeredBy(userMessageAt(3, 'x'.repeat(100)))

describe('ChatContextBuilder', () => {
  describe('getMessages', () => {
    it.effect.each([
      {
        name: 'an uncut chat, every message',
        asked: chat,
        read: { chatId: chat.id },
        sent: [firstMessage],
      },
      {
        name: 'a cut chat, those from the start its context stores, opened by its summary',
        asked: cut,
        read: { chatId: chat.id, id: { gte: firstMessage.id } },
        sent: [{ author: 'user' as const, text: `${summaryLead}\n\nA summary.` }, firstMessage],
      },
    ])("reads the context of the user's chat: $name", ({ asked, read, sent }) => {
      const chatWheres: Array<ChatEntitySelectWhere> = []
      const messageWheres: Array<MessageEntityWhere> = []
      return Effect.gen(function* () {
        const contexts = yield* ChatContextBuilder

        const found = yield* contexts.getMessages(where)

        assertEquals(found, sent)
        assert.deepStrictEqual(chatWheres, [{ id: chat.id, userId: owner }])
        assert.deepStrictEqual(messageWheres, [read])
      }).pipe(
        Effect.provide(
          layerChatTest({
            chats: {
              selectOne: (read) =>
                Effect.sync(() => {
                  chatWheres.push(read)
                }).pipe(Effect.andThen(encodeRow(Chat)(asked))),
            },
            messages: {
              selectMany: (read) =>
                Effect.sync(() => {
                  messageWheres.push(read)
                }).pipe(
                  Effect.andThen(SchemaCodec.encode(Message)(firstMessage)),
                  Effect.map((row) => Array.of(row)),
                ),
            },
          }),
        ),
      )
    })
  })

  describe('summarise', () => {
    it.effect(
      "summarises the messages a cut leaves out, with the summary the context had, billed to the chat's user, and returns the summary with the first message kept, writing no chat",
      () => {
        const assistant = recordChatAssistant({
          summary: Effect.succeed('A newer summary.'),
        })
        const meter = recordBilledOwners()
        return Effect.gen(function* () {
          const contexts = yield* ChatContextBuilder

          const summarised = yield* contexts.summarise(where)

          assertEquals(yield* assistant.summarised, [
            [{ author: 'user', text: `${summaryLead}\n\nA summary.` }, long, longReply],
          ])
          assertEquals(yield* meter.billed, [
            {
              owner: { userId: owner, purpose: LlmUsagePurpose.make('summary') },
              answer: 'A newer summary.',
            },
          ])
          assert.deepStrictEqual(
            summarised,
            Option.some({ compacted: 'A newer summary.', headMessageId: short.id }),
          )
        }).pipe(
          Effect.provide(
            layerChatTest(holding(cut, [long, longReply, short]), {
              assistant: assistant.layer,
              meter: meter.layer,
              chatContextTokensLimit: 150,
            }),
          ),
        )
      },
    )

    it.effect('whose summary fails fails as the assistant did', () => {
      const assistant = recordChatAssistant({
        summary: Effect.fail(assistantOverloaded),
      })
      return Effect.gen(function* () {
        const contexts = yield* ChatContextBuilder

        const error = yield* contexts.summarise(where).pipe(Effect.flip)

        assert.strictEqual(error, assistantOverloaded)
      }).pipe(
        Effect.provide(
          layerChatTest(holding(chat, [long, longReply, short]), {
            assistant: assistant.layer,
            meter: recordBilledOwners().layer,
            chatContextTokensLimit: 150,
          }),
        ),
      )
    })

    it.effect(
      'of a context whose split drops none summarises those that remain and keeps its head',
      () => {
        const assistant = recordChatAssistant({ summary: Effect.succeed('A summary.') })
        const answered = answeredBy(longReply)
        return Effect.gen(function* () {
          const contexts = yield* ChatContextBuilder

          const summarised = yield* contexts.summarise(where)

          assertEquals(yield* assistant.summarised, [[long, answered]])
          assert.deepStrictEqual(
            summarised,
            Option.some({ compacted: 'A summary.', headMessageId: long.id }),
          )
        }).pipe(
          Effect.provide(
            layerChatTest(holding(chat, [long, answered]), {
              assistant: assistant.layer,
              meter: recordBilledOwners().layer,
              chatContextTokensLimit: 1000,
            }),
          ),
        )
      },
    )

    it.effect('of a chat with no message asks for no summary and returns none', () => {
      const assistant = recordChatAssistant()
      return Effect.gen(function* () {
        const contexts = yield* ChatContextBuilder

        const summarised = yield* contexts.summarise(where)

        assertEquals(yield* assistant.summarised, [])
        assert.deepStrictEqual(summarised, Option.none())
      }).pipe(
        Effect.provide(
          layerChatTest(holding(chat, []), {
            assistant: assistant.layer,
            chatContextTokensLimit: 150,
          }),
        ),
      )
    })
  })
})
