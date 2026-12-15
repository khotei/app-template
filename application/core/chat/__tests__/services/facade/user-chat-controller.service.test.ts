import { assert, describe, it } from '@effect/vitest'
import { Array as Arr, DateTime, Effect, Layer, Option, Ref } from 'effect'

import { UserLlmUsageLimiter } from '@app-template/application/usage'
import { LlmUsageLimitReachedError } from '@app-template/application/usage/domain'
import type { UserId } from '@app-template/application/user/domain'
import { recordMessages } from '@app-template/packages/aws/queue/testing'
import { SchemaCodec } from '@app-template/packages/schema'
import { assertSchemaEquals, encodeRow, epoch } from '@app-template/packages/testing'

import type { ChatEntitySelectWhere } from '#chat/data/chat.entity'
import type { MessageEntityWhere } from '#chat/data/message.entity'
import type { RunEntitySelectWhere } from '#chat/data/run.entity'
import { Chat, ChatNotFoundError, ChatTitle } from '#chat/domain/chat.model'
import { Message } from '#chat/domain/message.model'
import { Run } from '#chat/domain/run.model'
import { UserChatController } from '#chat/services/facade/user-chat-controller.service'
import { chat, firstMessage, owner, queuedRun } from '#testing/chat/chat.test-fixture'
import { layerChatTest } from '#testing/chat/chat.test-layer'
import { chatQueues } from '#testing/chat/chat-queue.test-fake'
import {
  recordChatWrites,
  recordMessageWrites,
  recordRunWrites,
} from '#testing/chat/chat-repository.test-fake'

const lisbonWeekend = ChatTitle.make('Lisbon weekend')

const limitReached = new LlmUsageLimitReachedError({
  renewsAt: DateTime.makeUnsafe('2026-12-16T10:00:00.000Z'),
})

/** A chat whose newest Run failed, so a retry may take it. */
const failedChat = new Chat({
  ...chat,
  run: Option.some(new Run({ ...queuedRun, status: 'failed' })),
})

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
      name: 'getOne',
      call: (users: UserChatController['Service'], where: Chat) => users.getOne(where),
    },
    {
      name: 'rename',
      call: (users: UserChatController['Service'], where: Chat) =>
        users.rename(where, lisbonWeekend),
    },
    {
      name: 'delete',
      call: (users: UserChatController['Service'], where: Chat) => users.delete(where),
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
              selectOne: (where) =>
                Ref.update(wheres, (all) => Arr.append(all, where)).pipe(
                  Effect.andThen(encodeRow(Chat)(titled)),
                ),
              update: () => Effect.void,
              delete: () => Effect.void,
            },
          }),
        ),
      )
    },
  )

  describe('ask', () => {
    it.effect("checks the user's limit, then asks the user's chat, storing the message", () => {
      const checked = Ref.makeUnsafe<ReadonlyArray<UserId>>([])
      const messages = recordMessageWrites()
      const runs = recordRunWrites()
      const events = recordMessages(chatQueues)
      return Effect.gen(function* () {
        const userChats = yield* UserChatController

        const asked = yield* userChats.ask({ id: chat.id, userId: owner }, 'Hello')

        assert.deepStrictEqual(yield* Ref.get(checked), [owner])
        assert.strictEqual(asked.text, 'Hello')
        assert.strictEqual((yield* messages.inserts).length, 1)
      }).pipe(
        Effect.provide(
          layerChatTest(
            {
              chats: { selectOne: encodeRow(Chat)(chat) },
              messages: messages.mock,
              runs: runs.mock,
            },
            {
              queue: events.layer,
              usages: Layer.mock(UserLlmUsageLimiter, {
                ensureBelowLimit: (userId) => Ref.update(checked, (all) => Arr.append(all, userId)),
              }),
            },
          ),
        ),
      )
    })
  })

  it.effect.each<{
    readonly name: string
    readonly call: (users: UserChatController['Service']) => Effect.Effect<unknown, unknown>
  }>([
    {
      name: 'ask',
      call: (users) => users.ask({ id: chat.id, userId: owner }, 'Hello'),
    },
    {
      name: 'retry',
      call: (users) => users.retry({ id: chat.id, userId: owner }),
    },
  ])(
    '$name of a user past their limit fails with LlmUsageLimitReachedError, storing nothing',
    ({ call }) =>
      Effect.gen(function* () {
        const userChats = yield* UserChatController

        const error = yield* call(userChats).pipe(Effect.flip)

        assert.strictEqual(error, limitReached)
      }).pipe(
        Effect.provide(
          layerChatTest(
            { chats: { selectOne: encodeRow(Chat)(failedChat) } },
            {
              usages: Layer.mock(UserLlmUsageLimiter, {
                ensureBelowLimit: () => Effect.fail(limitReached),
              }),
            },
          ),
        ),
      ),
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
          { id: firstMessage.id, chatId: chat.id, userId: owner },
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
          { id: queuedRun.id, chatId: chat.id, userId: owner },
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
