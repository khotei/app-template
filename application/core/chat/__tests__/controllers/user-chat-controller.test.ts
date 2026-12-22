import { assert, describe, it } from '@effect/vitest'
import { Array as Arr, DateTime, Effect, Option, Ref } from 'effect'

import { SchemaCodec } from '@app-template/packages/schema'
import { assertSchemaEquals, encodeRow, epoch } from '@app-template/packages/testing'

import { UserChatController } from '#chat/controllers/user-chat-controller'
import { Chat, ChatNotFoundError, ChatTitle } from '#chat/domain/chat/chat.model'
import { Message } from '#chat/domain/message/message.model'
import { Run } from '#chat/domain/run/run.model'
import type { ChatEntitySelectWhere } from '#chat/infra/data/chat.entity'
import type { MessageEntityWhere } from '#chat/infra/data/message.entity'
import type { RunEntitySelectWhere } from '#chat/infra/data/run.entity'
import { recordChatWrites } from '#testing/chat/chat-repository.test-fake'
import { chat, firstMessage, owner, queuedRun } from '#testing/chat/chat.test-fixture'
import { layerChatTest } from '#testing/chat/chat.test-layer'

const lisbonWeekend = ChatTitle.make('Lisbon weekend')

describe('UserChatController', () => {
  describe('rename', () => {
    it.effect("writes the title of the user's chat alone, under its id and owner", () => {
      const chats = recordChatWrites({ selectOne: encodeRow(Chat)(chat) })
      return Effect.gen(function* () {
        const userChats = yield* UserChatController

        const renamed = yield* userChats.rename({ id: chat.id, userId: owner }, lisbonWeekend)

        assert.deepStrictEqual(yield* chats.updates, [
          {
            set: {
              id: chat.id,
              title: yield* SchemaCodec.encode(ChatTitle)(lisbonWeekend),
              updatedAt: DateTime.toDateUtc(epoch),
            },
            where: { id: chat.id, userId: owner },
          },
        ])
        assert.deepStrictEqual(renamed.title, Option.some(lisbonWeekend))
      }).pipe(Effect.provide(layerChatTest({ chats: chats.mock })))
    })
  })

  it.effect.each([
    {
      call: (users: UserChatController['Service'], where: Chat) => users.getOne(where),
      name: 'getOne',
    },
    {
      call: (users: UserChatController['Service'], where: Chat) =>
        users.rename(where, lisbonWeekend),
      name: 'rename',
    },
    {
      call: (users: UserChatController['Service'], where: Chat) => users.delete(where),
      name: 'delete',
    },
  ])(
    '$name with a whole chat as its where reads the chat by its id and owner alone',
    ({ call }) => {
      const wheres = Ref.makeUnsafe<ReadonlyArray<ChatEntitySelectWhere>>([])
      const titled = new Chat({ ...chat, title: Option.some(lisbonWeekend) })
      return Effect.gen(function* () {
        const userChats = yield* UserChatController

        yield* call(userChats, titled)

        assert.deepStrictEqual((yield* Ref.get(wheres))[0], { id: chat.id, userId: owner })
      }).pipe(
        Effect.provide(
          layerChatTest({
            chats: {
              delete: () => Effect.void,
              selectOne: (where) =>
                Ref.update(wheres, (all) => Arr.append(all, where)).pipe(
                  Effect.andThen(encodeRow(Chat)(titled)),
                ),
              update: () => Effect.void,
            },
          }),
        ),
      )
    },
  )

  describe('getMessages', () => {
    it.effect("reads the user's chat for its owner, then the chat's messages", () => {
      const wheres = Ref.makeUnsafe<ReadonlyArray<ChatEntitySelectWhere | MessageEntityWhere>>([])
      const record = (where: ChatEntitySelectWhere | MessageEntityWhere) =>
        Ref.update(wheres, (all) => Arr.append(all, where))
      return Effect.gen(function* () {
        const userChats = yield* UserChatController

        yield* userChats.getMessages({ chatId: chat.id, userId: owner })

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

    it.effect("of another user's chat is ChatNotFoundError, reading no message", () =>
      Effect.gen(function* () {
        const userChats = yield* UserChatController

        const error = yield* userChats
          .getMessages({ chatId: chat.id, userId: owner })
          .pipe(Effect.flip)

        assertSchemaEquals(ChatNotFoundError, error, new ChatNotFoundError({ id: chat.id }))
      }).pipe(Effect.provide(layerChatTest({ chats: { selectOne: () => Effect.succeedNone } }))),
    )
  })

  describe('getMessage', () => {
    it.effect('with a whole message as its where reads it by its id, chat and owner alone', () => {
      const wheres = Ref.makeUnsafe<ReadonlyArray<MessageEntityWhere>>([])
      return Effect.gen(function* () {
        const userChats = yield* UserChatController

        yield* userChats.getMessage(firstMessage)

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
    it.effect('with a whole Run as its where reads it by its id, chat and owner alone', () => {
      const wheres = Ref.makeUnsafe<ReadonlyArray<RunEntitySelectWhere>>([])
      return Effect.gen(function* () {
        const userChats = yield* UserChatController

        yield* userChats.getRun(queuedRun)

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
  })
})
