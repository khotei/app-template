import { assert, describe, it } from '@effect/vitest'
import { Array as Arr, DateTime, Effect, Layer, Option, Ref } from 'effect'

import type { UserId } from '@app-template/application/user/domain'
import { UserId as UserIdSchema } from '@app-template/application/user/domain'
import { SchemaCodec } from '@app-template/packages/schema'
import { assertSchemaEquals, encodeRow, epoch, isUuidV7 } from '@app-template/packages/testing'

import { UserChatController } from '#chat/controllers/user-chat-controller'
import { Chat, ChatNotFoundError, ChatTitle } from '#chat/domain/chat/chat.model'
import { Message } from '#chat/domain/message/message.model'
import { RunLimit } from '#chat/domain/run-limit/run-limit.model'
import { Run, RunNotFoundError } from '#chat/domain/run/run.model'
import type { ChatEntitySelectWhere } from '#chat/infra/data/chat.repository'
import type { MessageEntityWhere } from '#chat/infra/data/message.repository'
import type { RunEntitySelectWhere } from '#chat/infra/data/run.repository'
import { AskMessageUseCase } from '#chat/use-cases/ask-message.use-case'
import { RetryMessageUseCase } from '#chat/use-cases/retry-message.use-case'
import { UserRunLimit } from '#chat/use-cases/user-run-limit'
import { UserRunLimiter } from '#chat/use-cases/user-run-limiter'
import { recordChatWrites } from '#testing/chat/chat-repository.test-fake'
import {
  chat,
  firstMessage,
  owner,
  queuedRun,
  unknownChatId,
} from '#testing/chat/chat.test-fixture'
import { layerChatTest } from '#testing/chat/chat.test-layer'

const lisbonWeekend = ChatTitle.make('Lisbon weekend')

/** A user who owns no chat of this file. */
const stranger = UserIdSchema.make('0192d4e0-7b3a-7c00-8000-000000000011')

type ChatCall = (
  userChats: UserChatController['Service'],
  userId: UserId,
) => Effect.Effect<unknown, unknown>

/** The controller's methods that read the user's chat by its id before they act. */
const chatReads: ReadonlyArray<{ readonly name: string; readonly call: ChatCall }> = [
  { call: (userChats, userId) => userChats.getChat(userId, chat.id), name: 'getChat' },
  {
    call: (userChats, userId) => userChats.renameChat(userId, chat.id, lisbonWeekend),
    name: 'renameChat',
  },
  { call: (userChats, userId) => userChats.deleteChat(userId, chat.id), name: 'deleteChat' },
]

/** The controller's methods that act on a chat of the user's, each refused for another's. */
const strangerCalls: ReadonlyArray<{ readonly name: string; readonly call: ChatCall }> = [
  {
    call: (userChats, userId) => userChats.renameChat(userId, chat.id, lisbonWeekend),
    name: 'renameChat',
  },
  { call: (userChats, userId) => userChats.deleteChat(userId, chat.id), name: 'deleteChat' },
  { call: (userChats, userId) => userChats.listMessages(userId, chat.id), name: 'listMessages' },
]

/** The commands that queue a Run, each behind the ask's limits. */
const limitedCalls: ReadonlyArray<{ readonly name: string; readonly call: ChatCall }> = [
  {
    call: (userChats, userId) => userChats.askMessage(userId, unknownChatId, 'Hello'),
    name: 'askMessage',
  },
  {
    call: (userChats, userId) => userChats.retryMessage(userId, unknownChatId),
    name: 'retryMessage',
  },
]

describe('UserChatController', () => {
  describe('createChat', () => {
    /*
     * The id's random bits come from `globalThis.crypto`, past any `SecureRandom` a test provides,
     * so the case asserts its form, not its value.
     */
    it.effect.fails(
      'inserts an untitled chat with a UUIDv7 id at the clock time, and returns it',
      () => {
        const chats = recordChatWrites()
        return Effect.gen(function* () {
          const userChats = yield* UserChatController

          const created = yield* userChats.createChat(owner)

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
        }).pipe(Effect.provide(layerChatTest({ chats: chats.mock })))
      },
    )
  })

  describe('listChats', () => {
    it.effect.fails("reads the user's chats", () => {
      const wheres = Ref.makeUnsafe<ReadonlyArray<ChatEntitySelectWhere>>([])
      return Effect.gen(function* () {
        const userChats = yield* UserChatController

        const listed = yield* userChats.listChats(owner)

        assert.deepStrictEqual(listed, [chat])
        assert.deepStrictEqual(yield* Ref.get(wheres), [{ userId: owner }])
      }).pipe(
        Effect.provide(
          layerChatTest({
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

  describe('getChat', () => {
    it.effect.each(chatReads)(
      '$name reads the chat by its id and its owner alone',
      ({ call }) => {
        const wheres = Ref.makeUnsafe<ReadonlyArray<ChatEntitySelectWhere>>([])
        return Effect.gen(function* () {
          const userChats = yield* UserChatController

          yield* call(userChats, owner)

          assert.deepStrictEqual((yield* Ref.get(wheres))[0], { id: chat.id, userId: owner })
        }).pipe(
          Effect.provide(
            layerChatTest({
              chats: {
                delete: () => Effect.void,
                selectOne: (where) =>
                  Ref.update(wheres, (all) => Arr.append(all, where)).pipe(
                    Effect.andThen(encodeRow(Chat)(chat)),
                  ),
                update: () => Effect.void,
              },
            }),
          ),
        )
      },
      { fails: true },
    )
  })

  describe('renameChat', () => {
    it.live.fails(
      "writes the title alone and a moved updatedAt under the chat's id and owner, and returns the chat",
      () => {
        const chats = recordChatWrites({ selectOne: encodeRow(Chat)(chat) })
        return Effect.gen(function* () {
          const userChats = yield* UserChatController

          const renamed = yield* userChats.renameChat(owner, chat.id, lisbonWeekend)

          assert.isTrue(DateTime.isGreaterThan(renamed.updatedAt, epoch))
          assert.deepStrictEqual(
            renamed,
            new Chat({
              ...chat,
              title: Option.some(lisbonWeekend),
              updatedAt: renamed.updatedAt,
            }),
          )
          assert.deepStrictEqual(yield* chats.updates, [
            {
              set: {
                id: chat.id,
                title: yield* SchemaCodec.encode(ChatTitle)(lisbonWeekend),
                updatedAt: DateTime.toDateUtc(renamed.updatedAt),
              },
              where: { id: chat.id, userId: owner },
            },
          ])
        }).pipe(Effect.provide(layerChatTest({ chats: chats.mock })))
      },
    )
  })

  describe('deleteChat', () => {
    it.effect.fails('reads the chat, then removes it, both under its owner', () => {
      const reads = Ref.makeUnsafe<ReadonlyArray<ChatEntitySelectWhere>>([])
      const chats = recordChatWrites({
        selectOne: (where) =>
          Ref.update(reads, (all) => Arr.append(all, where)).pipe(
            Effect.andThen(encodeRow(Chat)(chat)),
          ),
      })
      return Effect.gen(function* () {
        const userChats = yield* UserChatController

        yield* userChats.deleteChat(owner, chat.id)

        assert.deepStrictEqual(yield* Ref.get(reads), [{ id: chat.id, userId: owner }])
        assert.deepStrictEqual(yield* chats.deletes, [{ id: chat.id, userId: owner }])
      }).pipe(Effect.provide(layerChatTest({ chats: chats.mock })))
    })
  })

  describe('listMessages', () => {
    it.effect.fails("reads the user's chat for its owner, then the chat's messages", () => {
      const wheres = Ref.makeUnsafe<ReadonlyArray<ChatEntitySelectWhere | MessageEntityWhere>>([])
      const record = (where: ChatEntitySelectWhere | MessageEntityWhere) =>
        Ref.update(wheres, (all) => Arr.append(all, where))
      return Effect.gen(function* () {
        const userChats = yield* UserChatController

        yield* userChats.listMessages(owner, chat.id)

        assert.deepStrictEqual(yield* Ref.get(wheres), [
          { id: chat.id, userId: owner },
          { chatId: chat.id, userId: owner },
        ])
      }).pipe(
        Effect.provide(
          layerChatTest({
            chats: {
              selectOne: (where) => record(where).pipe(Effect.andThen(encodeRow(Chat)(chat))),
            },
            messages: { selectMany: (where) => record(where).pipe(Effect.as([])) },
          }),
        ),
      )
    })
  })

  // No message read and no write is mocked: one the flow makes dies, failing the case.
  it.effect.each(strangerCalls)(
    "$name of another user's chat is ChatNotFoundError, read under that user, writing nothing",
    ({ call }) => {
      const reads = Ref.makeUnsafe<ReadonlyArray<ChatEntitySelectWhere>>([])
      const chats = recordChatWrites({
        selectOne: (where) =>
          Ref.update(reads, (all) => Arr.append(all, where)).pipe(Effect.as(Option.none())),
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
    { fails: true },
  )

  describe('getMessage', () => {
    it.effect.fails('reads the message by its id, chat and owner alone', () => {
      const wheres = Ref.makeUnsafe<ReadonlyArray<MessageEntityWhere>>([])
      return Effect.gen(function* () {
        const userChats = yield* UserChatController

        yield* userChats.getMessage(owner, chat.id, firstMessage.id)

        assert.deepStrictEqual(yield* Ref.get(wheres), [
          { chatId: chat.id, id: firstMessage.id, userId: owner },
        ])
      }).pipe(
        Effect.provide(
          layerChatTest({
            messages: {
              selectOne: (where) =>
                Ref.update(wheres, (all) => Arr.append(all, where)).pipe(
                  Effect.andThen(encodeRow(Message)(firstMessage)),
                ),
            },
          }),
        ),
      )
    })
  })

  describe('getRun', () => {
    it.effect.fails('reads the Run by its id, chat and owner alone', () => {
      const wheres = Ref.makeUnsafe<ReadonlyArray<RunEntitySelectWhere>>([])
      return Effect.gen(function* () {
        const userChats = yield* UserChatController

        yield* userChats.getRun(owner, chat.id, queuedRun.id)

        assert.deepStrictEqual(yield* Ref.get(wheres), [
          { chatId: chat.id, id: queuedRun.id, userId: owner },
        ])
      }).pipe(
        Effect.provide(
          layerChatTest({
            runs: {
              selectOne: (where) =>
                Ref.update(wheres, (all) => Arr.append(all, where)).pipe(
                  Effect.andThen(encodeRow(Run)(queuedRun)),
                ),
            },
          }),
        ),
      )
    })

    it.effect.fails(
      'of a Run the database finds none of fails RunNotFoundError by its id alone',
      () =>
        Effect.gen(function* () {
          const userChats = yield* UserChatController

          const error = yield* userChats.getRun(owner, chat.id, queuedRun.id).pipe(Effect.flip)

          assertSchemaEquals(
            RunNotFoundError,
            error,
            new RunNotFoundError({ where: { id: queuedRun.id } }),
          )
        }).pipe(Effect.provide(layerChatTest({ runs: { selectOne: () => Effect.succeedNone } }))),
    )
  })

  it.effect.each(limitedCalls)(
    '$name in a chat the user has none of fails ChatNotFoundError before any limit is checked',
    ({ call }) =>
      Effect.gen(function* () {
        const userChats = yield* UserChatController

        const error = yield* call(userChats, owner).pipe(Effect.flip)

        assertSchemaEquals(ChatNotFoundError, error, new ChatNotFoundError({ id: unknownChatId }))
      }).pipe(
        Effect.provide(
          // Fresh: `layerChatTest` builds the same controller over the use cases without limits.
          Layer.fresh(UserChatController.layerNoDeps).pipe(
            Layer.provide([
              AskMessageUseCase.layerWithLimitsNoDeps,
              RetryMessageUseCase.layerWithLimitsNoDeps,
            ]),
            Layer.provide(UserRunLimiter.layerNoDeps),
            /*
             * Every limit dies when called: the spend's and the budget's limiters and the Runs'
             * count are `Layer.mock`s that implement nothing, so the case passes only if none is
             * reached.
             */
            Layer.provide(layerChatTest({ chats: { selectOne: () => Effect.succeedNone } })),
            Layer.provide(Layer.succeed(UserRunLimit, Option.some(RunLimit.make(1)))),
          ),
        ),
      ),
    { fails: true },
  )
})
