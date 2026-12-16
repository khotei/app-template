import { assert, describe, it } from '@effect/vitest'
import { assertEquals } from '@effect/vitest/utils'
import { Array as Arr, DateTime, Effect, Option, Ref } from 'effect'

import { LlmUsagePurpose } from '@app-template/application/usage/domain'
import { recordBilledOwners } from '@app-template/application/usage/testing'
import { UserId } from '@app-template/application/user/domain'
import { assertSchemaEquals, encodeRow, epoch, recordLogs } from '@app-template/packages/testing'

import type { MessageEntityWhere } from '#chat/data/message.entity'
import { Chat, ChatTitle } from '#chat/domain/chat/chat.model'
import { Message, MessageNotFoundError } from '#chat/domain/message/message.model'
import { ChatTitleGenerator } from '#chat/services/facade/chat-title-generator.service'
import { chat, chatId, firstMessage, owner } from '#testing/chat/chat.test-fixture'
import { layerChatTest } from '#testing/chat/chat.test-layer'
import { recordChatAssistant } from '#testing/chat/chat-assistant.test-fake'
import { recordChatWrites } from '#testing/chat/chat-repository.test-fake'

const stranger = UserId.make('0192d4e0-7b3a-7c00-8000-000000000011')

describe('ChatTitleGenerator', () => {
  describe('title', () => {
    it.effect("titles the user's untitled chat from the one message its ids name", () => {
      const lisbonWeekend = ChatTitle.make('Lisbon weekend')
      const assistant = recordChatAssistant({ title: Effect.succeed(lisbonWeekend) })
      const meter = recordBilledOwners()
      const { logs, layer: logger } = recordLogs()
      const reads = Ref.makeUnsafe<ReadonlyArray<MessageEntityWhere>>([])
      const chats = recordChatWrites({ selectOne: encodeRow(Chat)(chat) })
      return Effect.gen(function* () {
        const titles = yield* ChatTitleGenerator
        yield* titles.title({ id: firstMessage.id, chatId, userId: owner })

        assert.deepStrictEqual(yield* Ref.get(reads), [
          { id: firstMessage.id, chatId, userId: owner },
        ])
        assert.deepStrictEqual(yield* chats.updates, [
          {
            set: { id: chatId, title: lisbonWeekend, updatedAt: DateTime.toDateUtc(epoch) },
            where: { id: chatId, userId: owner, title: { isNull: true } },
          },
        ])
        assertEquals(yield* assistant.texts, ['Plan a weekend in Lisbon'])
        assertEquals(yield* meter.billed, [
          {
            owner: { userId: owner, purpose: LlmUsagePurpose.make('title') },
            answer: lisbonWeekend,
          },
        ])
        assert.deepStrictEqual(logs, [])
      }).pipe(
        Effect.provide([
          layerChatTest(
            {
              messages: {
                selectOne: (where) =>
                  Ref.update(reads, (all) => Arr.append(all, where)).pipe(
                    Effect.andThen(encodeRow(Message)(firstMessage)),
                  ),
              },
              chats: chats.mock,
            },
            { assistant: assistant.layer, meter: meter.layer },
          ),
          logger,
        ]),
      )
    })

    it.effect('of a first message of 3 000 characters asks from its first 2 000', () => {
      const long = new Message({
        ...firstMessage,
        text: `${'a'.repeat(2_000)}${'b'.repeat(1_000)}`,
      })
      const assistant = recordChatAssistant({ title: Effect.succeed(ChatTitle.make('Lisbon')) })
      return Effect.gen(function* () {
        const titles = yield* ChatTitleGenerator

        yield* titles.title({ id: long.id, chatId, userId: owner })

        assertEquals(yield* assistant.texts, ['a'.repeat(2_000)])
      }).pipe(
        Effect.provide(
          layerChatTest(
            {
              messages: { selectOne: encodeRow(Message)(long) },
              chats: recordChatWrites({ selectOne: encodeRow(Chat)(chat) }).mock,
            },
            { assistant: assistant.layer, meter: recordBilledOwners().layer },
          ),
        ),
      )
    })

    it.effect(
      "of ids whose message the database finds none of, another user's, fails MessageNotFoundError, without asking",
      () => {
        const assistant = recordChatAssistant({
          title: Effect.succeed(ChatTitle.make('Lisbon weekend')),
        })
        const reads = Ref.makeUnsafe<ReadonlyArray<MessageEntityWhere>>([])
        return Effect.gen(function* () {
          const titles = yield* ChatTitleGenerator
          const error = yield* titles
            .title({ id: firstMessage.id, chatId, userId: stranger })
            .pipe(Effect.flip)

          assertSchemaEquals(
            MessageNotFoundError,
            error,
            new MessageNotFoundError({ id: firstMessage.id }),
          )
          assert.deepStrictEqual(yield* Ref.get(reads), [
            { id: firstMessage.id, chatId, userId: stranger },
          ])
          assertEquals(yield* assistant.texts, [])
        }).pipe(
          Effect.provide(
            layerChatTest(
              {
                messages: {
                  selectOne: (where) =>
                    Ref.update(reads, (all) => Arr.append(all, where)).pipe(
                      Effect.as(Option.none()),
                    ),
                },
              },
              { assistant: assistant.layer },
            ),
          ),
        )
      },
    )
  })
})
