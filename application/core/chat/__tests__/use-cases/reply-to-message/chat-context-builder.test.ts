import { assert, describe, it } from '@effect/vitest'
import { Effect, Option } from 'effect'

import { LlmUsagePurpose } from '@app-template/application/usage/domain'
import { recordBilledOwners } from '@app-template/application/usage/testing'
import { SchemaCodec } from '@app-template/packages/schema'
import { encodeRow } from '@app-template/packages/testing'

import { Chat } from '#chat/domain/chat/chat.model'
import { Message } from '#chat/domain/message/message.model'
import type { ChatEntitySelectWhere } from '#chat/infra/data/chat.repository'
import type { MessageEntityWhere } from '#chat/infra/data/message.repository'
import { ChatContextBuilder } from '#chat/use-cases/reply-to-message/chat-context-builder'
import { recordChatAssistant } from '#testing/chat/chat-assistant.test-fake'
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
        asked: chat,
        name: 'an uncut chat, every message',
        read: { chatId: chat.id, userId: owner },
        sent: [firstMessage],
      },
      {
        asked: cut,
        name: 'a cut chat, those from the start its context stores, opened by its summary',
        read: { chatId: chat.id, id: { gte: firstMessage.id }, userId: owner },
        sent: [{ author: 'user' as const, text: `${summaryLead}\n\nA summary.` }, firstMessage],
      },
    ])(
      "reads the context of the user's chat: $name",
      ({ asked, read, sent }) => {
        const chatWheres: Array<ChatEntitySelectWhere> = []
        const messageWheres: Array<MessageEntityWhere> = []
        return Effect.gen(function* () {
          const contexts = yield* ChatContextBuilder

          const found = yield* contexts.getMessages(where)

          assert.deepStrictEqual(found, sent)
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
      },
      { fails: true },
    )
  })

  describe('summarise', () => {
    it.effect.fails(
      "summarises the messages a cut leaves out, with the summary the context had, billed to the chat's user, and returns the summary with the first message kept, writing no chat",
      () => {
        const assistant = recordChatAssistant({
          summary: Effect.succeed('A newer summary.'),
        })
        const meter = recordBilledOwners()
        return Effect.gen(function* () {
          const contexts = yield* ChatContextBuilder

          const summarised = yield* contexts.summarise(where)

          assert.deepStrictEqual(yield* assistant.summarised, [
            [{ author: 'user', text: `${summaryLead}\n\nA summary.` }, long, longReply],
          ])
          assert.deepStrictEqual(yield* meter.billed, [
            {
              answer: 'A newer summary.',
              owner: { purpose: LlmUsagePurpose.make('summary'), userId: owner },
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
              chatContextTokensLimit: 150,
              meter: meter.layer,
            }),
          ),
        )
      },
    )

    it.effect.fails('whose summary fails fails as the assistant did', () => {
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
            chatContextTokensLimit: 150,
            meter: recordBilledOwners().layer,
          }),
        ),
      )
    })

    it.effect.fails(
      'of a context whose split drops none summarises those that remain and keeps its head',
      () => {
        const assistant = recordChatAssistant({ summary: Effect.succeed('A summary.') })
        return Effect.gen(function* () {
          const contexts = yield* ChatContextBuilder

          const summarised = yield* contexts.summarise(where)

          assert.deepStrictEqual(yield* assistant.summarised, [[long, longReply]])
          assert.deepStrictEqual(
            summarised,
            Option.some({ compacted: 'A summary.', headMessageId: long.id }),
          )
        }).pipe(
          Effect.provide(
            layerChatTest(holding(chat, [long, longReply]), {
              assistant: assistant.layer,
              chatContextTokensLimit: 1000,
              meter: recordBilledOwners().layer,
            }),
          ),
        )
      },
    )

    it.effect.fails('of a chat with no message asks for no summary and returns none', () => {
      const assistant = recordChatAssistant()
      return Effect.gen(function* () {
        const contexts = yield* ChatContextBuilder

        const summarised = yield* contexts.summarise(where)

        assert.deepStrictEqual(yield* assistant.summarised, [])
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
