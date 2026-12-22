import { assert, describe, it } from '@effect/vitest'
import { Array as Arr, DateTime, Effect, Layer, Option, Ref } from 'effect'

import type { UserId } from '@app-template/application/user/domain'
import { SchemaCodec } from '@app-template/packages/schema'
import { assertSchemaEquals, encodeRow, epoch, isUuidV7 } from '@app-template/packages/testing'

import { Chat, ChatNotFoundError, ChatTitle } from '#chat/domain/chat/chat.model'
import type { ChatId } from '#chat/domain/chat/chat.util'
import type {
  ChatEntitySelectWhere,
  ChatEntitySet,
  ChatEntityWhere,
} from '#chat/infra/data/chat.entity'
import { ChatRepository } from '#chat/infra/data/chat.repository'
import { ChatStore } from '#chat/services/chat/chat-store.service'
import { recordChatWrites } from '#testing/chat/chat-repository.test-fake'
import { chat, firstMessage, owner, unknownChatId } from '#testing/chat/chat.test-fixture'

/** The service over a repository that implements only the methods the case gives; any other dies. */
const chatServiceOver = ({
  chats = {},
}: {
  readonly chats?: Layer.PartialEffectful<ChatRepository['Service']>
}) => ChatStore.layerNoDeps.pipe(Layer.provide(Layer.mock(ChatRepository, chats)))

const trip = ChatTitle.make('Trip')

const lisbonWeekend = ChatTitle.make('Lisbon weekend')

const cut = { compacted: 'A summary.', headMessageId: firstMessage.id }

/** A chat's two writes, a user's rename and a reply's cut, and the row each hands the repository. */
const updateFields: ReadonlyArray<{
  readonly name: string
  readonly fields: Partial<Pick<Chat, 'context' | 'title'>>
  readonly row: Partial<Pick<ChatEntitySet, 'context' | 'title'>>
}> = [
  { fields: { title: Option.some(trip) }, name: 'title', row: { title: 'Trip' } },
  {
    fields: { context: Option.some(cut) },
    name: 'context',
    row: { context: { compacted: 'A summary.', headMessageId: firstMessage.id } },
  },
]

type ChatCall = (
  service: ChatStore['Service'],
  userId: UserId,
  chatId: ChatId,
) => Effect.Effect<unknown, ChatNotFoundError>

const chatCalls: ReadonlyArray<{ readonly name: string; readonly call: ChatCall }> = [
  { call: (service, userId, chatId) => service.getOne({ id: chatId, userId }), name: 'getOne' },
  {
    call: (service, userId, chatId) =>
      service.update({ title: Option.some(trip) }, { id: chatId, userId }),
    name: 'update',
  },
  { call: (service, userId, chatId) => service.delete({ id: chatId, userId }), name: 'delete' },
]

/** A title a where names, and what the repository's filter holds for it. */
const titleWheres: ReadonlyArray<{
  readonly name: string
  readonly title: Chat['title']
  readonly stored: Required<ChatEntityWhere>['title']
}> = [
  { name: 'none', stored: { isNull: true }, title: Option.none() },
  { name: 'some', stored: 'Trip', title: Option.some(trip) },
]

describe('ChatStore', () => {
  describe('create', () => {
    /*
     * The id's random bits come from `globalThis.crypto`, past any `SecureRandom` a test provides,
     * so the case asserts its form, not its value.
     */
    it.effect('inserts an untitled chat with a UUIDv7 id at the clock time, and returns it', () => {
      const chats = recordChatWrites()
      return Effect.gen(function* () {
        const service = yield* ChatStore

        const created = yield* service.create(owner)

        assert.isTrue(isUuidV7(created.id))
        assert.deepStrictEqual(
          created,
          new Chat({ createdAt: epoch, id: created.id, updatedAt: epoch, userId: owner }),
        )
        assert.deepStrictEqual(yield* chats.inserts, [
          {
            context: null,
            createdAt: DateTime.toDateUtc(epoch),
            id: created.id,
            title: null,
            updatedAt: DateTime.toDateUtc(epoch),
            userId: owner,
          },
        ])
      }).pipe(Effect.provide(chatServiceOver({ chats: chats.mock })))
    })
  })

  describe('update', () => {
    it.live.each(updateFields)(
      "writes only the $name and a moved updatedAt under the owner's where, and returns the chat",
      ({ fields, row }) => {
        const chats = recordChatWrites({ selectOne: encodeRow(Chat)(chat) })
        return Effect.gen(function* () {
          const service = yield* ChatStore

          const updated = yield* service.update(fields, { id: chat.id, userId: owner })

          assert.isTrue(DateTime.isGreaterThan(updated.updatedAt, epoch))
          assert.deepStrictEqual(
            updated,
            new Chat({ ...chat, ...fields, updatedAt: updated.updatedAt }),
          )
          assert.deepStrictEqual(yield* chats.updates, [
            {
              set: { id: chat.id, ...row, updatedAt: DateTime.toDateUtc(updated.updatedAt) },
              where: { id: chat.id, userId: owner },
            },
          ])
        }).pipe(Effect.provide(chatServiceOver({ chats: chats.mock })))
      },
    )

    it.effect.each(titleWheres)(
      'where the title is $name reads and writes only while the chat holds it',
      ({ title, stored }) => {
        const reads = Ref.makeUnsafe<ReadonlyArray<ChatEntitySelectWhere>>([])
        const chats = recordChatWrites({
          selectOne: (where) =>
            Ref.update(reads, (all) => Arr.append(all, where)).pipe(
              Effect.andThen(encodeRow(Chat)(chat)),
            ),
        })
        return Effect.gen(function* () {
          const service = yield* ChatStore

          const updated = yield* service.update(
            { title: Option.some(lisbonWeekend) },
            { id: chat.id, title },
          )

          assert.deepStrictEqual(updated.title, Option.some(lisbonWeekend))
          assert.deepStrictEqual(yield* Ref.get(reads), [{ id: chat.id, title: stored }])
          assert.deepStrictEqual(
            Arr.map(yield* chats.updates, ({ where }) => where),
            [{ id: chat.id, title: stored }],
          )
        }).pipe(Effect.provide(chatServiceOver({ chats: chats.mock })))
      },
    )
  })

  describe('list', () => {
    it.effect("reads the user's chats", () => {
      const wheres = Ref.makeUnsafe<ReadonlyArray<ChatEntitySelectWhere>>([])
      return Effect.gen(function* () {
        const service = yield* ChatStore

        assert.deepStrictEqual(yield* service.list(owner), [chat])
        assert.deepStrictEqual(yield* Ref.get(wheres), [{ userId: owner }])
      }).pipe(
        Effect.provide(
          chatServiceOver({
            chats: {
              selectMany: (where) =>
                Ref.update(wheres, (all) => Arr.append(all, where)).pipe(
                  Effect.andThen(SchemaCodec.encode(Chat)(chat)),
                  Effect.map((row) => [row]),
                ),
            },
          }),
        ),
      )
    })
  })

  describe('delete', () => {
    it.effect('reads the chat, then removes it, both under its owner', () => {
      const reads = Ref.makeUnsafe<ReadonlyArray<ChatEntitySelectWhere>>([])
      const chats = recordChatWrites({
        selectOne: (where) =>
          Ref.update(reads, (all) => Arr.append(all, where)).pipe(
            Effect.andThen(encodeRow(Chat)(chat)),
          ),
      })
      return Effect.gen(function* () {
        const service = yield* ChatStore

        yield* service.delete({ id: chat.id, userId: owner })

        assert.deepStrictEqual(yield* Ref.get(reads), [{ id: chat.id, userId: owner }])
        assert.deepStrictEqual(yield* chats.deletes, [{ id: chat.id, userId: owner }])
      }).pipe(Effect.provide(chatServiceOver({ chats: chats.mock })))
    })
  })

  it.effect.each(chatCalls)(
    '$name of a chat the database finds none of is ChatNotFoundError, writing nothing',
    ({ call }) =>
      Effect.gen(function* () {
        const service = yield* ChatStore

        const missing = yield* call(service, owner, unknownChatId).pipe(Effect.flip)

        assertSchemaEquals(ChatNotFoundError, missing, new ChatNotFoundError({ id: unknownChatId }))
      }).pipe(Effect.provide(chatServiceOver({ chats: { selectOne: () => Effect.succeedNone } }))),
  )
})
