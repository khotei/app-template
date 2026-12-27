import { assert, describe, it } from '@effect/vitest'
import { DateTime, Effect, Number as Num, Option, Ref, Struct } from 'effect'
import { Spy } from 'effect/testing'

import { LlmUsagePurpose } from '@app-template/application/usage/domain'
import { recordBilledOwners } from '@app-template/application/usage/testing'
import { assertSchemaEquals, ranWith, recordLogs } from '@app-template/packages/testing'

import { Chat, ChatNotFoundError, ChatTitle } from '#chat/domain/chat/chat.model'
import { MessageNotFoundError, UserMessage } from '#chat/domain/message/message.model'
import type { MessageWhere } from '#chat/infra/data/message.repository'
import { TitleChatUseCase } from '#chat/use-cases/title-chat.use-case'
import { recordChatAssistant } from '#testing/chat/chat-assistant.test-fake'
import {
  recordChatReads,
  recordChatWrites,
  stubChatRead,
  stubMessageRead,
} from '#testing/chat/chat-repository.test-fake'
import {
  chat,
  chatId,
  firstMessage,
  lisbonWeekend,
  owner,
  stranger,
} from '#testing/chat/chat.test-fixture'
import { layerChatTest } from '#testing/chat/chat.test-layer'

/** `chat` with the title its user gave it. */
const renamed = new Chat({ ...chat, title: Option.some(ChatTitle.make('My weekend')) })

type ChatRead = Effect.Effect<Chat, ChatNotFoundError>

/** A stub of the chat's read: `first` answers the first one, `later` each one after it. */
function stubChatReadsInTurn({
  first,
  later,
}: {
  readonly first: ChatRead
  readonly later: ChatRead
}) {
  const count = Ref.makeUnsafe(0)
  return {
    getOne: () =>
      Ref.getAndUpdate(count, (earlier) => Num.increment(earlier)).pipe(
        Effect.flatMap((earlier) => (earlier === 0 ? first : later)),
      ),
  }
}

describe('TitleChatUseCase', () => {
  describe('title', () => {
    it.effect(
      "titles the user's untitled chat from the first 2 000 characters of the one message its ids name, writing the chat only while it is untitled",
      () => {
        const long = new UserMessage({
          ...firstMessage,
          text: `${'a'.repeat(2_000)}${'b'.repeat(1_000)}`,
        })
        // Older than the write, so a titled chat that took new times differs.
        const read = new Chat({
          ...chat,
          context: Option.some({ compacted: 'A summary.', headMessageId: firstMessage.id }),
          createdAt: DateTime.makeUnsafe(-2000),
          updatedAt: DateTime.makeUnsafe(-1000),
        })
        const assistant = recordChatAssistant({ title: Effect.succeed(lisbonWeekend) })
        const meter = recordBilledOwners()
        const { logs, layer: logger } = recordLogs()
        const getMessage = Spy.effect((_where: MessageWhere) => Effect.succeed(long))
        const chatReads = recordChatReads(read)
        const chats = recordChatWrites(chatReads.mock)
        return Effect.gen(function* () {
          const titles = yield* TitleChatUseCase

          yield* titles.title({ chatId, id: firstMessage.id, userId: owner })

          assert.deepStrictEqual(yield* ranWith(getMessage), [
            { chatId, id: firstMessage.id, userId: owner },
          ])
          assert.deepStrictEqual(yield* chatReads.reads, [
            { id: chatId, userId: owner }, // before the billed ask
            { id: chatId, userId: owner }, // right before the write
          ])
          assert.deepStrictEqual(yield* chats.updates, [
            {
              chat: new Chat({ ...read, title: Option.some(lisbonWeekend) }),
              where: { title: Option.none() },
            },
          ])
          assert.deepStrictEqual(yield* assistant.texts, ['a'.repeat(2_000)])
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
                chats: Struct.pick(chats.mock, ['getOne', 'update']),
                messages: stubMessageRead(getMessage),
              },
              { assistant: assistant.layer, meter: meter.layer },
            ),
            logger,
          ]),
        )
      },
    )

    it.effect(
      "of ids whose message its read finds none of, another user's, fails MessageNotFoundError, without asking",
      () => {
        const assistant = recordChatAssistant({
          title: Effect.succeed(lisbonWeekend),
        })
        const getMessage = Spy.effect((where: MessageWhere) =>
          Effect.fail(new MessageNotFoundError({ id: where.id })),
        )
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
          assert.deepStrictEqual(yield* ranWith(getMessage), [
            { chatId, id: firstMessage.id, userId: stranger },
          ])
          assert.deepStrictEqual(yield* assistant.texts, [])
        }).pipe(
          Effect.provide(
            layerChatTest(
              { messages: stubMessageRead(getMessage) },
              { assistant: assistant.layer },
            ),
          ),
        )
      },
    )

    it.effect('of a chat already titled succeeds, asking, billing and writing nothing', () => {
      const assistant = recordChatAssistant({ title: Effect.succeed(lisbonWeekend) })
      const meter = recordBilledOwners()
      const chats = recordChatWrites(stubChatRead(renamed))
      return Effect.gen(function* () {
        const titles = yield* TitleChatUseCase

        yield* titles.title({ chatId, id: firstMessage.id, userId: owner })

        assert.deepStrictEqual(
          {
            asked: yield* assistant.texts,
            billed: yield* meter.billed,
            updates: yield* chats.updates,
          },
          { asked: [], billed: [], updates: [] },
        )
      }).pipe(
        Effect.provide(
          layerChatTest(
            {
              chats: Struct.pick(chats.mock, ['getOne', 'update']),
              messages: stubMessageRead(() => Effect.succeed(firstMessage)),
            },
            { assistant: assistant.layer, meter: meter.layer },
          ),
        ),
      )
    })

    it.effect(
      'of a chat gone since its message was read fails ChatNotFoundError, asking, billing and writing nothing',
      () => {
        const assistant = recordChatAssistant({ title: Effect.succeed(lisbonWeekend) })
        const meter = recordBilledOwners()
        const chats = recordChatWrites({
          getOne: (where) => Effect.fail(new ChatNotFoundError({ id: where.id })),
        })
        return Effect.gen(function* () {
          const titles = yield* TitleChatUseCase

          const error = yield* titles
            .title({ chatId, id: firstMessage.id, userId: owner })
            .pipe(Effect.flip)

          assertSchemaEquals(ChatNotFoundError, error, new ChatNotFoundError({ id: chatId }))
          assert.deepStrictEqual(
            {
              asked: yield* assistant.texts,
              billed: yield* meter.billed,
              updates: yield* chats.updates,
            },
            { asked: [], billed: [], updates: [] },
          )
        }).pipe(
          Effect.provide(
            layerChatTest(
              {
                chats: Struct.pick(chats.mock, ['getOne', 'update']),
                messages: stubMessageRead(() => Effect.succeed(firstMessage)),
              },
              { assistant: assistant.layer, meter: meter.layer },
            ),
          ),
        )
      },
    )

    it.effect('of a chat whose context a reply cut during the ask keeps that context', () => {
      const cut = new Chat({
        ...chat,
        context: Option.some({ compacted: 'A summary.', headMessageId: firstMessage.id }),
      })
      const assistant = recordChatAssistant({ title: Effect.succeed(lisbonWeekend) })
      const meter = recordBilledOwners()
      const chats = recordChatWrites(
        stubChatReadsInTurn({ first: Effect.succeed(chat), later: Effect.succeed(cut) }),
      )
      return Effect.gen(function* () {
        const titles = yield* TitleChatUseCase

        yield* titles.title({ chatId, id: firstMessage.id, userId: owner })

        assert.deepStrictEqual(yield* chats.updates, [
          {
            chat: new Chat({ ...cut, title: Option.some(lisbonWeekend) }),
            where: { title: Option.none() },
          },
        ])
      }).pipe(
        Effect.provide(
          layerChatTest(
            {
              chats: Struct.pick(chats.mock, ['getOne', 'update']),
              messages: stubMessageRead(() => Effect.succeed(firstMessage)),
            },
            { assistant: assistant.layer, meter: meter.layer },
          ),
        ),
      )
    })

    it.effect(
      'of a chat its user renamed during the ask succeeds after the billed ask, writing no title',
      () => {
        const assistant = recordChatAssistant({ title: Effect.succeed(lisbonWeekend) })
        const meter = recordBilledOwners()
        const chats = recordChatWrites(
          stubChatReadsInTurn({ first: Effect.succeed(chat), later: Effect.succeed(renamed) }),
        )
        return Effect.gen(function* () {
          const titles = yield* TitleChatUseCase

          yield* titles.title({ chatId, id: firstMessage.id, userId: owner })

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
              {
                chats: Struct.pick(chats.mock, ['getOne', 'update']),
                messages: stubMessageRead(() => Effect.succeed(firstMessage)),
              },
              { assistant: assistant.layer, meter: meter.layer },
            ),
          ),
        )
      },
    )

    it.effect(
      'of a chat deleted during the ask fails ChatNotFoundError after the billed ask, writing no title',
      () => {
        const assistant = recordChatAssistant({ title: Effect.succeed(lisbonWeekend) })
        const meter = recordBilledOwners()
        const chats = recordChatWrites(
          stubChatReadsInTurn({
            first: Effect.succeed(chat),
            later: Effect.fail(new ChatNotFoundError({ id: chatId })),
          }),
        )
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
              {
                chats: Struct.pick(chats.mock, ['getOne', 'update']),
                messages: stubMessageRead(() => Effect.succeed(firstMessage)),
              },
              { assistant: assistant.layer, meter: meter.layer },
            ),
          ),
        )
      },
    )
  })
})
