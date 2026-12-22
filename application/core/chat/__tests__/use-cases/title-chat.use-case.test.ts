import { assert, describe, it } from '@effect/vitest'
import { Array as Arr, DateTime, Effect, Option, Ref } from 'effect'

import { LlmUsagePurpose } from '@app-template/application/usage/domain'
import { recordBilledOwners } from '@app-template/application/usage/testing'
import { UserId } from '@app-template/application/user/domain'
import { assertSchemaEquals, encodeRow, epoch, recordLogs } from '@app-template/packages/testing'

import { Chat, ChatNotFoundError, ChatTitle } from '#chat/domain/chat/chat.model'
import { Message, MessageNotFoundError, UserMessage } from '#chat/domain/message/message.model'
import type { ChatEntitySelectWhere } from '#chat/infra/data/chat.repository'
import type { MessageEntityWhere } from '#chat/infra/data/message.repository'
import { TitleChatUseCase } from '#chat/use-cases/title-chat.use-case'
import { recordChatAssistant } from '#testing/chat/chat-assistant.test-fake'
import { recordChatWrites } from '#testing/chat/chat-repository.test-fake'
import { chat, chatId, firstMessage, owner } from '#testing/chat/chat.test-fixture'
import { layerChatTest } from '#testing/chat/chat.test-layer'

const stranger = UserId.make('0192d4e0-7b3a-7c00-8000-000000000011')

describe('TitleChatUseCase', () => {
  describe('title', () => {
    it.effect(
      "titles the user's untitled chat from the one message its ids name, reading and writing the chat only while it is untitled",
      () => {
        const lisbonWeekend = ChatTitle.make('Lisbon weekend')
        const assistant = recordChatAssistant({ title: Effect.succeed(lisbonWeekend) })
        const meter = recordBilledOwners()
        const { logs, layer: logger } = recordLogs()
        const reads = Ref.makeUnsafe<ReadonlyArray<MessageEntityWhere>>([])
        const chatReads = Ref.makeUnsafe<ReadonlyArray<ChatEntitySelectWhere>>([])
        const chats = recordChatWrites({
          selectOne: (where) =>
            Ref.update(chatReads, (all) => Arr.append(all, where)).pipe(
              Effect.andThen(encodeRow(Chat)(chat)),
            ),
        })
        return Effect.gen(function* () {
          const titles = yield* TitleChatUseCase
          yield* titles.title({ chatId, id: firstMessage.id, userId: owner })

          assert.deepStrictEqual(yield* Ref.get(reads), [
            { chatId, id: firstMessage.id, userId: owner },
          ])
          assert.deepStrictEqual(yield* Ref.get(chatReads), [
            { id: chatId, title: { isNull: true }, userId: owner },
          ])
          assert.deepStrictEqual(yield* chats.updates, [
            {
              set: { id: chatId, title: lisbonWeekend, updatedAt: DateTime.toDateUtc(epoch) },
              where: { id: chatId, title: { isNull: true }, userId: owner },
            },
          ])
          assert.deepStrictEqual(yield* assistant.texts, ['Plan a weekend in Lisbon'])
          assert.deepStrictEqual(yield* meter.billed, [
            {
              answer: lisbonWeekend,
              owner: { purpose: LlmUsagePurpose.make('title'), userId: owner },
            },
          ])
          assert.deepStrictEqual(logs, [])
        }).pipe(
          Effect.provide([
            layerChatTest(
              {
                chats: chats.mock,
                messages: {
                  selectOne: (where) =>
                    Ref.update(reads, (all) => Arr.append(all, where)).pipe(
                      Effect.andThen(encodeRow(Message)(firstMessage)),
                    ),
                },
              },
              { assistant: assistant.layer, meter: meter.layer },
            ),
            logger,
          ]),
        )
      },
    )

    it.effect('of a first message of 3 000 characters asks from its first 2 000', () => {
      const long = new UserMessage({
        ...firstMessage,
        text: `${'a'.repeat(2_000)}${'b'.repeat(1_000)}`,
      })
      const assistant = recordChatAssistant({ title: Effect.succeed(ChatTitle.make('Lisbon')) })
      return Effect.gen(function* () {
        const titles = yield* TitleChatUseCase

        yield* titles.title({ chatId, id: long.id, userId: owner })

        assert.deepStrictEqual(yield* assistant.texts, ['a'.repeat(2_000)])
      }).pipe(
        Effect.provide(
          layerChatTest(
            {
              chats: recordChatWrites({ selectOne: encodeRow(Chat)(chat) }).mock,
              messages: { selectOne: encodeRow(Message)(long) },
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
          const titles = yield* TitleChatUseCase
          const error = yield* titles
            .title({ chatId, id: firstMessage.id, userId: stranger })
            .pipe(Effect.flip)

          assertSchemaEquals(
            MessageNotFoundError,
            error,
            new MessageNotFoundError({ id: firstMessage.id }),
          )
          assert.deepStrictEqual(yield* Ref.get(reads), [
            { chatId, id: firstMessage.id, userId: stranger },
          ])
          assert.deepStrictEqual(yield* assistant.texts, [])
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

    it.effect(
      'when its read finds no untitled chat, one titled or deleted before it, fails ChatNotFoundError after the billed ask, writing no title',
      () => {
        const lisbonWeekend = ChatTitle.make('Lisbon weekend')
        const assistant = recordChatAssistant({ title: Effect.succeed(lisbonWeekend) })
        const meter = recordBilledOwners()
        const chats = recordChatWrites({ selectOne: () => Effect.succeedNone })
        return Effect.gen(function* () {
          const titles = yield* TitleChatUseCase
          const error = yield* titles
            .title({ chatId, id: firstMessage.id, userId: owner })
            .pipe(Effect.flip)

          assertSchemaEquals(ChatNotFoundError, error, new ChatNotFoundError({ id: chatId }))
          assert.deepStrictEqual(yield* chats.updates, [])
          assert.deepStrictEqual(yield* assistant.texts, ['Plan a weekend in Lisbon'])
          assert.deepStrictEqual(yield* meter.billed, [
            {
              answer: lisbonWeekend,
              owner: { purpose: LlmUsagePurpose.make('title'), userId: owner },
            },
          ])
        }).pipe(
          Effect.provide(
            layerChatTest(
              { chats: chats.mock, messages: { selectOne: encodeRow(Message)(firstMessage) } },
              { assistant: assistant.layer, meter: meter.layer },
            ),
          ),
        )
      },
    )
  })
})
