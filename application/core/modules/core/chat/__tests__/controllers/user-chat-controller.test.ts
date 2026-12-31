import { assert, describe, it } from '@effect/vitest'
import { Array as Arr, DateTime, Effect, Option, String as Str, Struct } from 'effect'
import { Spy } from 'effect/testing'

import { Chat, ChatId, ChatNotFoundError, MessageId, UserMessage } from '@app-template/domain/chat'
import {
  chat,
  firstMessage,
  lisbonWeekend,
  owner,
  queuedRun,
  stranger,
} from '@app-template/domain/chat/testing'
import type { UserId } from '@app-template/domain/user'
import { assertSchemaEquals, epoch, ranWith } from '@app-template/packages/testing'

import { UserChatController } from '#chat/controllers/user-chat-controller'
import type { ChatsSelectOptions, ChatsWhere, ChatWhere } from '#chat/infra/data/chat.repository'
import type { MessagesWhere, MessageWhere } from '#chat/infra/data/message.repository'
import type { RunWhere } from '#chat/infra/data/run.repository'
import { EntityOrder, type SelectOptionsOf } from '#data'
import {
  recordChatReads,
  recordChatWrites,
  stubChatRead,
  stubMessageRead,
} from '#testing/chat/chat-repository.test-fake'
import { layerChatTest } from '#testing/chat/chat.test-layer'

/** The id at `index` of a listing. */
const listedId = (index: number) =>
  ChatId.make(`0192d4e0-7b3a-7c00-8000-${Str.padStart(12, '0')(String(index))}`)

/** The first `count` chats of a listing. */
const listedChats = (count: number) =>
  Arr.makeBy(count, (index) => new Chat({ ...chat, id: listedId(index) }))

/** The first `count` messages of a listing. */
const listedMessages = (count: number) =>
  Arr.makeBy(
    count,
    (index) => new UserMessage({ ...firstMessage, id: MessageId.make(listedId(index)) }),
  )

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
    call: (userChats, userId) => userChats.listMessages({ id: chat.id, userId }, undefined),
    name: 'listMessages',
  },
]

describe('UserChatController', () => {
  describe('listChats', () => {
    it.effect.each([
      { cursor: undefined, name: 'from the newest, given no cursor', where: { userId: owner } },
      {
        cursor: chat.id,
        name: 'from the cursor it is given',
        where: { id: { to: chat.id }, userId: owner },
      },
    ])("reads the user's chats $name, the newest first, one past the page", ({ cursor, where }) => {
      const select = Spy.effect(
        (_read: { readonly options: ChatsSelectOptions | undefined; readonly where: ChatsWhere }) =>
          Effect.succeed([chat]),
      )
      return Effect.gen(function* () {
        const userChats = yield* UserChatController

        yield* userChats.listChats({ userId: owner }, cursor)

        assert.deepStrictEqual(yield* ranWith(select), [
          { options: { limit: 51, orderBy: EntityOrder.latestById }, where },
        ])
      }).pipe(
        Effect.provide(
          layerChatTest({
            chats: { select: (where, options) => select({ options, where }) },
          }),
        ),
      )
    })

    it.effect.each([
      { found: [], items: [], name: 'no chat', nextCursor: Option.none() },
      {
        found: listedChats(50),
        items: listedChats(50),
        name: 'a full page',
        nextCursor: Option.none(),
      },
      {
        found: listedChats(51),
        items: listedChats(50),
        name: 'one chat past a page',
        nextCursor: Option.some(listedId(50)),
      },
    ])(
      'of $name found answers at most a page, and as the next cursor the chat past it, if any',
      ({ found, items, nextCursor }) =>
        Effect.gen(function* () {
          const userChats = yield* UserChatController

          const page = yield* userChats.listChats({ userId: owner })

          assert.deepStrictEqual(page, { items, nextCursor })
        }).pipe(Effect.provide(layerChatTest({ chats: { select: () => Effect.succeed(found) } }))),
    )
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
          compacted: Option.some({ headMessageId: firstMessage.id, text: 'A summary.' }),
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
    it.effect.each([
      { cursor: undefined, from: {}, name: 'from the newest, given no cursor' },
      {
        cursor: firstMessage.id,
        from: { id: { to: firstMessage.id } },
        name: 'from the cursor it is given',
      },
    ])(
      "reads the user's chat for its owner, then its messages $name, the newest first, one past the page",
      ({ cursor, from }) => {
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

          yield* userChats.listMessages({ id: chat.id, userId: owner }, cursor)

          assert.deepStrictEqual(yield* ranWith(reads), [
            { id: chat.id, userId: owner },
            {
              options: { limit: 31, orderBy: EntityOrder.latestById },
              where: { chatId: chat.id, userId: owner, ...from },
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

    it.effect.each([
      { found: 30, name: 'a full page', nextCursor: Option.none() },
      {
        found: 31,
        name: 'one message past a page',
        nextCursor: Option.some(MessageId.make(listedId(30))),
      },
    ])(
      'of $name found answers at most a page, and as the next cursor the message past it, if any',
      ({ found, nextCursor }) =>
        Effect.gen(function* () {
          const userChats = yield* UserChatController

          const page = yield* userChats.listMessages({ id: chat.id, userId: owner }, undefined)

          assert.deepStrictEqual(page, { items: listedMessages(30), nextCursor })
        }).pipe(
          Effect.provide(
            layerChatTest({
              chats: { getOne: () => Effect.succeed(chat) },
              messages: { select: () => Effect.succeed(listedMessages(found)) },
            }),
          ),
        ),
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
