import { assert, describe, it } from '@effect/vitest'
import { Array as Arr, DateTime, Effect, Option, Struct } from 'effect'
import { Spy, TestClock } from 'effect/testing'

import type { UserId } from '@app-template/application/user/domain'
import { EntityOrder, type SelectOptionsOf } from '@app-template/kernel/data'
import { assertSchemaEquals, epoch, ranWith } from '@app-template/packages/testing'

import { UserChatController } from '#chat/controllers/user-chat-controller'
import { Chat, ChatNotFoundError } from '#chat/domain/chat/chat.model'
import type { Run } from '#chat/domain/run/run.model'
import type { ChatsSelectOptions, ChatsWhere, ChatWhere } from '#chat/infra/data/chat.repository'
import type { MessagesWhere, MessageWhere } from '#chat/infra/data/message.repository'
import type { RunWhere } from '#chat/infra/data/run.repository'
import {
  recordChatReads,
  recordChatWrites,
  stubChatRead,
  stubMessageRead,
} from '#testing/chat/chat-repository.test-fake'
import {
  chat,
  firstMessage,
  lisbonWeekend,
  overdueAt,
  owner,
  queuedRun,
  stranger,
  withNewest,
} from '#testing/chat/chat.test-fixture'
import { type ChatRepositoryMocks, layerChatTest } from '#testing/chat/chat.test-layer'

type ChatCall = (
  userChats: UserChatController['Service'],
  userId: UserId,
) => Effect.Effect<unknown, unknown>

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

/** `chat` as read with its Run queued, overdue at `overdueAt`. */
const waitingChat = withNewest(queuedRun)

/**
 * The controller's reads that answer a Run, alone or on its record, each made by the owner over the
 * calls it may make.
 */
const runReads: ReadonlyArray<{
  readonly mocks: ChatRepositoryMocks
  readonly name: string
  readonly readRun: (
    userChats: UserChatController['Service'],
  ) => Effect.Effect<Option.Option<Run>, unknown>
}> = [
  {
    mocks: { chats: { select: () => Effect.succeed([waitingChat]) } },
    name: 'listChats',
    readRun: (userChats) =>
      userChats
        .listChats({ userId: owner })
        .pipe(Effect.map((chats) => Option.flatMap(Arr.head(chats), ({ run }) => run))),
  },
  {
    mocks: { chats: stubChatRead(waitingChat) },
    name: 'getChat',
    readRun: (userChats) =>
      userChats.getChat({ id: chat.id, userId: owner }).pipe(Effect.map(({ run }) => run)),
  },
  {
    mocks: {
      chats: Struct.pick(recordChatWrites(stubChatRead(waitingChat)).mock, ['getOne', 'update']),
    },
    name: 'renameChat',
    readRun: (userChats) =>
      userChats
        .renameChat({ id: chat.id, userId: owner }, lisbonWeekend)
        .pipe(Effect.map(({ run }) => run)),
  },
  {
    mocks: {
      chats: stubChatRead(waitingChat),
      messages: { select: () => Effect.succeed([firstMessage]) },
    },
    name: 'listMessages',
    readRun: (userChats) =>
      userChats
        .listMessages({ id: chat.id, userId: owner })
        .pipe(Effect.map((messages) => Option.map(Arr.head(messages), ({ run }) => run))),
  },
  {
    mocks: { messages: stubMessageRead(() => Effect.succeed(firstMessage)) },
    name: 'getMessage',
    readRun: (userChats) =>
      userChats
        .getMessage({ chatId: chat.id, id: firstMessage.id, userId: owner })
        .pipe(Effect.map(({ run }) => Option.some(run))),
  },
  {
    mocks: { runs: { getOne: () => Effect.succeed(queuedRun) } },
    name: 'getRun',
    readRun: (userChats) =>
      userChats
        .getRun({ chatId: chat.id, id: queuedRun.id, userId: owner })
        .pipe(Effect.map((run) => Option.some(run))),
  },
]

describe('UserChatController', () => {
  describe('listChats', () => {
    it.effect("reads the user's chats, the newest first", () => {
      const select = Spy.effect(
        (_read: { readonly options: ChatsSelectOptions | undefined; readonly where: ChatsWhere }) =>
          Effect.succeed([chat]),
      )
      return Effect.gen(function* () {
        const userChats = yield* UserChatController

        const listed = yield* userChats.listChats({ userId: owner })

        assert.deepStrictEqual(listed, [chat])
        assert.deepStrictEqual(yield* ranWith(select), [
          { options: { orderBy: EntityOrder.latest }, where: { userId: owner } },
        ])
      }).pipe(
        Effect.provide(
          layerChatTest({
            chats: { select: (where, options) => select({ options, where }) },
          }),
        ),
      )
    })
  })

  describe('getChat', () => {
    it.effect('reads the chat by its id and its owner alone', () => {
      const { mock, reads } = recordChatReads(chat)
      return Effect.gen(function* () {
        const userChats = yield* UserChatController

        yield* userChats.getChat({ id: chat.id, userId: owner })

        assert.deepStrictEqual(yield* reads, [{ id: chat.id, userId: owner }])
      }).pipe(Effect.provide(layerChatTest({ chats: mock })))
    })
  })

  describe('renameChat', () => {
    it.effect(
      "writes the chat as read but for its title, on whatever title it has, and returns it with that write's time",
      () => {
        // Older than the write, so a renamed chat that kept the read's time, or took a new one as
        // its creation's, differs.
        const read = new Chat({
          ...chat,
          context: Option.some({ compacted: 'A summary.', headMessageId: firstMessage.id }),
          createdAt: DateTime.makeUnsafe(-2000),
          updatedAt: DateTime.makeUnsafe(-1000),
        })
        const named = new Chat({ ...read, title: Option.some(lisbonWeekend) })
        const chats = recordChatWrites(stubChatRead(read))
        return Effect.gen(function* () {
          const userChats = yield* UserChatController

          const renamed = yield* userChats.renameChat({ id: chat.id, userId: owner }, lisbonWeekend)

          assert.deepStrictEqual(renamed, new Chat({ ...named, updatedAt: epoch }))
          assert.deepStrictEqual(yield* chats.updates, [{ chat: named }])
        }).pipe(
          Effect.provide(layerChatTest({ chats: Struct.pick(chats.mock, ['getOne', 'update']) })),
        )
      },
    )
  })

  describe('deleteChat', () => {
    it.effect('reads the chat, then removes it, both under its owner', () => {
      const { mock, reads } = recordChatReads(chat)
      const chats = recordChatWrites(mock)
      return Effect.gen(function* () {
        const userChats = yield* UserChatController

        yield* userChats.deleteChat({ id: chat.id, userId: owner })

        assert.deepStrictEqual(yield* reads, [{ id: chat.id, userId: owner }])
        assert.deepStrictEqual(yield* chats.deletes, [chat])
      }).pipe(
        Effect.provide(layerChatTest({ chats: Struct.pick(chats.mock, ['delete', 'getOne']) })),
      )
    })
  })

  describe('listMessages', () => {
    it.effect(
      "reads the user's chat for its owner, then the chat's messages in creation order",
      () => {
        const reads = Spy.effect(
          (
            _read:
              | ChatWhere
              | {
                  readonly options: SelectOptionsOf<'messages'> | undefined
                  readonly where: MessagesWhere
                },
          ) => Effect.void,
        )
        return Effect.gen(function* () {
          const userChats = yield* UserChatController

          yield* userChats.listMessages({ id: chat.id, userId: owner })

          assert.deepStrictEqual(yield* ranWith(reads), [
            { id: chat.id, userId: owner },
            {
              options: { orderBy: EntityOrder.earliest },
              where: { chatId: chat.id, userId: owner },
            },
          ])
        }).pipe(
          Effect.provide(
            layerChatTest({
              chats: { getOne: (where) => reads(where).pipe(Effect.as(chat)) },
              messages: {
                select: (where, options) => reads({ options, where }).pipe(Effect.as([])),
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
      const getOne = Spy.effect((where: ChatWhere) =>
        Effect.fail(new ChatNotFoundError({ id: where.id })),
      )
      return Effect.gen(function* () {
        const userChats = yield* UserChatController

        const error = yield* call(userChats, stranger).pipe(Effect.flip)

        assertSchemaEquals(ChatNotFoundError, error, new ChatNotFoundError({ id: chat.id }))
        assert.deepStrictEqual(yield* ranWith(getOne), [{ id: chat.id, userId: stranger }])
      }).pipe(Effect.provide(layerChatTest({ chats: { getOne } })))
    },
  )

  // No write of a Run is mocked: a read that stored the failure would die on it.
  it.effect.each(runReads)(
    '$name answers a Run overdue as failed, writing no Run',
    ({ mocks, readRun }) =>
      Effect.gen(function* () {
        const userChats = yield* UserChatController
        yield* TestClock.setTime(DateTime.toEpochMillis(overdueAt))

        const run = yield* readRun(userChats)

        assert.deepStrictEqual(
          Option.map(run, ({ status }) => status),
          Option.some('failed'),
        )
      }).pipe(Effect.provide(layerChatTest(mocks))),
  )

  describe('getMessage', () => {
    it.effect('reads the message by its id, chat and owner alone', () => {
      const getMessage = Spy.effect((_where: MessageWhere) => Effect.succeed(firstMessage))
      return Effect.gen(function* () {
        const userChats = yield* UserChatController

        yield* userChats.getMessage({ chatId: chat.id, id: firstMessage.id, userId: owner })

        assert.deepStrictEqual(yield* ranWith(getMessage), [
          { chatId: chat.id, id: firstMessage.id, userId: owner },
        ])
      }).pipe(Effect.provide(layerChatTest({ messages: stubMessageRead(getMessage) })))
    })
  })

  describe('getRun', () => {
    it.effect('reads the Run by its id, chat and owner alone', () => {
      const getOne = Spy.effect((_where: RunWhere) => Effect.succeed(queuedRun))
      return Effect.gen(function* () {
        const userChats = yield* UserChatController

        yield* userChats.getRun({ chatId: chat.id, id: queuedRun.id, userId: owner })

        assert.deepStrictEqual(yield* ranWith(getOne), [
          { chatId: chat.id, id: queuedRun.id, userId: owner },
        ])
      }).pipe(Effect.provide(layerChatTest({ runs: { getOne } })))
    })
  })
})
