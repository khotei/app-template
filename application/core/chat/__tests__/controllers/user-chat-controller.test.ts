import { assert, describe, it } from '@effect/vitest'
import { Array as Arr, Effect, Layer, Option, Ref } from 'effect'

import type { UserId } from '@app-template/application/user/domain'
import { UserId as UserIdSchema } from '@app-template/application/user/domain'
import { EntityOrder, type SelectOptionsOf } from '@app-template/kernel/data'
import { assertSchemaEquals, epoch } from '@app-template/packages/testing'

import { UserChatController } from '#chat/controllers/user-chat-controller'
import { Chat, ChatNotFoundError, ChatTitle } from '#chat/domain/chat/chat.model'
import { RunLimit } from '#chat/domain/run-limit/run-limit.model'
import type { ChatsWhere, ChatWhere } from '#chat/infra/data/chat.repository'
import type { MessagesWhere, MessageWhere } from '#chat/infra/data/message.repository'
import type { RunWhere } from '#chat/infra/data/run.repository'
import { UserRunLimit } from '#chat/infra/settings/user-run-limit'
import { RunLimiter } from '#chat/services/run-limiter'
import { AskMessageUseCase } from '#chat/use-cases/ask-message.use-case'
import { RetryMessageUseCase } from '#chat/use-cases/retry-message.use-case'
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

/** The commands that queue a Run, each behind the ask's limits. */
const limitedCalls: ReadonlyArray<{
  readonly name: string
  readonly call: ChatCall
}> = [
  {
    call: (userChats, userId) => userChats.askMessage({ id: unknownChatId, userId }, 'Hello'),
    name: 'askMessage',
  },
  {
    call: (userChats, userId) => userChats.retryMessage({ id: unknownChatId, userId }),
    name: 'retryMessage',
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

        assert.deepStrictEqual(created, chat)
        assert.deepStrictEqual(yield* chats.inserts, [{ userId: owner }])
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
              selectMany: (where, options) =>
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
            chats: {
              delete: () => Effect.void,
              getOne: (where) =>
                Ref.update(wheres, (all) => Arr.append(all, where)).pipe(Effect.as(chat)),
              update: () => Effect.succeed({ updatedAt: epoch }),
            },
          }),
        ),
      )
    })
  })

  describe('renameChat', () => {
    it.effect(
      "writes the title alone under the chat's id and owner, and returns the chat as written",
      () => {
        const chats = recordChatWrites({ getOne: () => Effect.succeed(chat) })
        return Effect.gen(function* () {
          const userChats = yield* UserChatController

          const renamed = yield* userChats.renameChat({ id: chat.id, userId: owner }, lisbonWeekend)

          assert.deepStrictEqual(
            renamed,
            new Chat({
              ...chat,
              title: Option.some(lisbonWeekend),
              updatedAt: epoch,
            }),
          )
          assert.deepStrictEqual(yield* chats.updates, [
            {
              set: { title: Option.some(lisbonWeekend) },
              where: { id: chat.id, userId: owner },
            },
          ])
        }).pipe(Effect.provide(layerChatTest({ chats: chats.mock })))
      },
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
        assert.deepStrictEqual(yield* chats.deletes, [{ id: chat.id, userId: owner }])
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
                selectMany: (where, options) =>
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
            messages: {
              getOne: (where) =>
                Ref.update(wheres, (all) => Arr.append(all, where)).pipe(Effect.as(firstMessage)),
            },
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
            Layer.provide(RunLimiter.layerNoDeps),
            /*
             * Every limit dies when called: the spend's and the budget's limiters and the Runs'
             * count are `Layer.mock`s that implement nothing, so the case passes only if none is
             * reached.
             */
            Layer.provide(
              layerChatTest({
                chats: { getOne: (where) => Effect.fail(new ChatNotFoundError({ id: where.id })) },
              }),
            ),
            Layer.provide(Layer.succeed(UserRunLimit, Option.some(RunLimit.make(1)))),
          ),
        ),
      ),
  )
})
