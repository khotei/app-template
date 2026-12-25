import { assert, describe, it } from '@effect/vitest'
import { Array as Arr, DateTime, Effect, Option, Ref } from 'effect'

import type { UserId } from '@app-template/application/user/domain'
import { UserId as UserIdSchema } from '@app-template/application/user/domain'
import { EntityOrder, type SelectOptionsOf } from '@app-template/kernel/data'
import { assertSchemaEquals, epoch, isUuidV7 } from '@app-template/packages/testing'

import { UserChatController } from '#chat/controllers/user-chat-controller'
import { Chat, ChatNotFoundError, ChatTitle } from '#chat/domain/chat/chat.model'
import type { ChatsWhere, ChatWhere } from '#chat/infra/data/chat.repository'
import type { MessagesWhere, MessageWhere } from '#chat/infra/data/message.repository'
import type { RunWhere } from '#chat/infra/data/run.repository'
import { recordChatWrites, stubMessageRead } from '#testing/chat/chat-repository.test-fake'
import { chat, firstMessage, owner, queuedRun } from '#testing/chat/chat.test-fixture'
import { layerChatTest } from '#testing/chat/chat.test-layer'

const lisbonWeekend = ChatTitle.make('Lisbon weekend')

/** A user who owns no chat of this file. */
const stranger = UserIdSchema.make('0192d4e0-7b3a-7c00-8000-000000000011')

type ChatCall = (
  userChats: UserChatController['Service'],
  userId: UserId,
) => Effect.Effect<unknown, unknown>

/** The controller's methods that read the user's chat by its id before they act. */
const chatReads: ReadonlyArray<{
  readonly name: string
  readonly call: ChatCall
}> = [
  {
    call: (userChats, userId) => userChats.getChat({ id: chat.id, userId }),
    name: 'getChat',
  },
  {
    call: (userChats, userId) => userChats.renameChat({ id: chat.id, userId }, lisbonWeekend),
    name: 'renameChat',
  },
  {
    call: (userChats, userId) => userChats.deleteChat({ id: chat.id, userId }),
    name: 'deleteChat',
  },
]

/** The controller's methods that act on a chat of the user's, each refused for another's. */
const strangerCalls: ReadonlyArray<{
  readonly name: string
  readonly call: ChatCall
}> = [
  {
    call: (userChats, userId) => userChats.renameChat({ id: chat.id, userId }, lisbonWeekend),
    name: 'renameChat',
  },
  {
    call: (userChats, userId) => userChats.deleteChat({ id: chat.id, userId }),
    name: 'deleteChat',
  },
  {
    call: (userChats, userId) => userChats.listMessages({ id: chat.id, userId }),
    name: 'listMessages',
  },
]

describe('UserChatController', () => {
  describe('createChat', () => {
    /*
     * The id's random bits come from `globalThis.crypto`, past any `SecureRandom` a test provides,
     * so the case asserts its form, not its value.
     */
    it.effect('inserts an untitled chat with a UUIDv7 id at the clock time, and returns it', () => {
      const chats = recordChatWrites()
      return Effect.gen(function* () {
        const userChats = yield* UserChatController

        const created = yield* userChats.createChat({ userId: owner })

        assert.isTrue(isUuidV7(created.id))
        assert.deepStrictEqual(created, new Chat({ ...chat, id: created.id }))
        assert.deepStrictEqual(yield* chats.inserts, [created])
      }).pipe(Effect.provide(layerChatTest({ chats: chats.mock })))
    })
  })

  describe('listChats', () => {
    it.effect("reads the user's chats, the newest first", () => {
      const reads = Ref.makeUnsafe<
        ReadonlyArray<{
          readonly options: SelectOptionsOf<'chats'> | undefined
          readonly where: ChatsWhere
        }>
      >([])
      return Effect.gen(function* () {
        const userChats = yield* UserChatController

        const listed = yield* userChats.listChats({ userId: owner })

        assert.deepStrictEqual(listed, [chat])
        assert.deepStrictEqual(yield* Ref.get(reads), [
          { options: { orderBy: EntityOrder.newestFirst }, where: { userId: owner } },
        ])
      }).pipe(
        Effect.provide(
          layerChatTest({
            chats: {
              select: (where, options) =>
                Ref.update(reads, (all) => Arr.append(all, { options, where })).pipe(
                  Effect.as([chat]),
                ),
            },
          }),
        ),
      )
    })
  })

  describe('getChat', () => {
    it.effect.each(chatReads)('$name reads the chat by its id and its owner alone', ({ call }) => {
      const wheres = Ref.makeUnsafe<ReadonlyArray<ChatWhere>>([])
      return Effect.gen(function* () {
        const userChats = yield* UserChatController

        yield* call(userChats, owner)

        assert.deepStrictEqual((yield* Ref.get(wheres))[0], { id: chat.id, userId: owner })
      }).pipe(
        Effect.provide(
          layerChatTest({
            chats: recordChatWrites({
              getOne: (where) =>
                Ref.update(wheres, (all) => Arr.append(all, where)).pipe(Effect.as(chat)),
            }).mock,
          }),
        ),
      )
    })
  })

  describe('renameChat', () => {
    it.effect(
      "writes the chat as read but for its title, on whatever title it has, and returns it with that write's time",
      () => {
        // Older than the write, so a renamed chat that kept the read's time differs.
        const read = new Chat({
          ...chat,
          context: Option.some({ compacted: 'A summary.', headMessageId: firstMessage.id }),
          updatedAt: DateTime.makeUnsafe(-1000),
        })
        const named = new Chat({ ...read, title: Option.some(lisbonWeekend) })
        const chats = recordChatWrites({ getOne: () => Effect.succeed(read) })
        return Effect.gen(function* () {
          const userChats = yield* UserChatController

          const renamed = yield* userChats.renameChat({ id: chat.id, userId: owner }, lisbonWeekend)

          assert.deepStrictEqual(renamed, new Chat({ ...named, updatedAt: epoch }))
          assert.deepStrictEqual(yield* chats.updates, [{ chat: named }])
        }).pipe(Effect.provide(layerChatTest({ chats: chats.mock })))
      },
    )

    it.effect('of a chat deleted between its read and its write fails ChatNotFoundError', () =>
      Effect.gen(function* () {
        const userChats = yield* UserChatController

        const error = yield* userChats
          .renameChat({ id: chat.id, userId: owner }, lisbonWeekend)
          .pipe(Effect.flip)

        assertSchemaEquals(ChatNotFoundError, error, new ChatNotFoundError({ id: chat.id }))
      }).pipe(
        Effect.provide(
          layerChatTest({
            chats: {
              getOne: () => Effect.succeed(chat),
              // The row is gone by now, so the write touches none.
              update: () => Effect.fail(new ChatNotFoundError({ id: chat.id })),
            },
          }),
        ),
      ),
    )
  })

  describe('deleteChat', () => {
    it.effect('reads the chat, then removes it, both under its owner', () => {
      const reads = Ref.makeUnsafe<ReadonlyArray<ChatWhere>>([])
      const chats = recordChatWrites({
        getOne: (where) => Ref.update(reads, (all) => Arr.append(all, where)).pipe(Effect.as(chat)),
      })
      return Effect.gen(function* () {
        const userChats = yield* UserChatController

        yield* userChats.deleteChat({ id: chat.id, userId: owner })

        assert.deepStrictEqual(yield* Ref.get(reads), [{ id: chat.id, userId: owner }])
        assert.deepStrictEqual(yield* chats.deletes, [chat])
      }).pipe(Effect.provide(layerChatTest({ chats: chats.mock })))
    })
  })

  describe('listMessages', () => {
    it.effect(
      "reads the user's chat for its owner, then the chat's messages in creation order",
      () => {
        const reads = Ref.makeUnsafe<
          ReadonlyArray<
            | ChatWhere
            | {
                readonly options: SelectOptionsOf<'messages'> | undefined
                readonly where: MessagesWhere
              }
          >
        >([])
        return Effect.gen(function* () {
          const userChats = yield* UserChatController

          yield* userChats.listMessages({ id: chat.id, userId: owner })

          assert.deepStrictEqual(yield* Ref.get(reads), [
            { id: chat.id, userId: owner },
            {
              options: { orderBy: EntityOrder.inCreationOrder },
              where: { chatId: chat.id, userId: owner },
            },
          ])
        }).pipe(
          Effect.provide(
            layerChatTest({
              chats: {
                getOne: (where) =>
                  Ref.update(reads, (all) => Arr.append(all, where)).pipe(Effect.as(chat)),
              },
              messages: {
                select: (where, options) =>
                  Ref.update(reads, (all) => Arr.append(all, { options, where })).pipe(
                    Effect.as([]),
                  ),
              },
            }),
          ),
        )
      },
    )
  })

  // No message read and no write is mocked: one the flow makes dies, failing the case.
  it.effect.each(strangerCalls)(
    "$name of another user's chat is ChatNotFoundError, read under that user, writing nothing",
    ({ call }) => {
      const reads = Ref.makeUnsafe<ReadonlyArray<ChatWhere>>([])
      const chats = recordChatWrites({
        getOne: (where) =>
          Ref.update(reads, (all) => Arr.append(all, where)).pipe(
            Effect.andThen(Effect.fail(new ChatNotFoundError({ id: where.id }))),
          ),
      })
      return Effect.gen(function* () {
        const userChats = yield* UserChatController

        const error = yield* call(userChats, stranger).pipe(Effect.flip)

        assertSchemaEquals(ChatNotFoundError, error, new ChatNotFoundError({ id: chat.id }))
        assert.deepStrictEqual(yield* Ref.get(reads), [{ id: chat.id, userId: stranger }])
        assert.deepStrictEqual(yield* chats.updates, [])
        assert.deepStrictEqual(yield* chats.deletes, [])
      }).pipe(Effect.provide(layerChatTest({ chats: chats.mock })))
    },
  )

  describe('getMessage', () => {
    it.effect('reads the message by its id, chat and owner alone', () => {
      const wheres = Ref.makeUnsafe<ReadonlyArray<MessageWhere>>([])
      return Effect.gen(function* () {
        const userChats = yield* UserChatController

        yield* userChats.getMessage({ chatId: chat.id, id: firstMessage.id, userId: owner })

        assert.deepStrictEqual(yield* Ref.get(wheres), [
          { chatId: chat.id, id: firstMessage.id, userId: owner },
        ])
      }).pipe(
        Effect.provide(
          layerChatTest({
            messages: stubMessageRead((where) =>
              Ref.update(wheres, (all) => Arr.append(all, where)).pipe(Effect.as(firstMessage)),
            ),
          }),
        ),
      )
    })
  })

  describe('getRun', () => {
    it.effect('reads the Run by its id, chat and owner alone', () => {
      const wheres = Ref.makeUnsafe<ReadonlyArray<RunWhere>>([])
      return Effect.gen(function* () {
        const userChats = yield* UserChatController

        yield* userChats.getRun({ chatId: chat.id, id: queuedRun.id, userId: owner })

        assert.deepStrictEqual(yield* Ref.get(wheres), [
          { chatId: chat.id, id: queuedRun.id, userId: owner },
        ])
      }).pipe(
        Effect.provide(
          layerChatTest({
            runs: {
              getOne: (where) =>
                Ref.update(wheres, (all) => Arr.append(all, where)).pipe(Effect.as(queuedRun)),
            },
          }),
        ),
      )
    })
  })
})
