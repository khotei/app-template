import { assert, describe, it } from '@effect/vitest'
import { Array as Arr, DateTime, Effect, Layer, Option, Ref } from 'effect'

import { LlmUsageLimitReachedError, UserLlmUsageService } from '@app-template/application/usage'
import type { UserId } from '@app-template/application/user/model'
import { recordMessages } from '@app-template/packages/aws/queue/testing'
import { SchemaCodec } from '@app-template/packages/schema'
import { encodeRow, epoch } from '@app-template/packages/testing'

import type { ChatEntitySelectWhere } from '#chat/data/chat.entity'
import { Chat, ChatTitle } from '#chat/domain/chat.model'
import { Run } from '#chat/domain/run.model'
import { UserChatService } from '#chat/services/user-chat.service'
import { chat, owner, queuedRun } from '#testing/chat/chat.test-fixture'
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

describe('UserChatService', () => {
  it.effect("rename writes the title of the user's chat alone, under its id and owner", () => {
    const chats = recordChatWrites({ selectOne: encodeRow(Chat)(chat) })
    return Effect.gen(function* () {
      const userChats = yield* UserChatService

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

  it.effect.each([
    {
      name: 'getOne',
      call: (users: UserChatService['Service'], where: Chat) => users.getOne(where),
    },
    {
      name: 'rename',
      call: (users: UserChatService['Service'], where: Chat) => users.rename(where, lisbonWeekend),
    },
    {
      name: 'delete',
      call: (users: UserChatService['Service'], where: Chat) => users.delete(where),
    },
  ])(
    '$name with a whole chat as its where reads the chat by its id and owner alone',
    ({ call }) => {
      const wheres: Array<ChatEntitySelectWhere> = []
      const titled = new Chat({ ...chat, title: Option.some(lisbonWeekend) })
      return Effect.gen(function* () {
        const userChats = yield* UserChatService

        yield* call(userChats, titled)

        assert.deepStrictEqual(wheres[0], { id: chat.id, userId: owner })
      }).pipe(
        Effect.provide(
          layerChatTest({
            chats: {
              selectOne: (where) =>
                Effect.sync(() => void wheres.push(where)).pipe(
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

  it.effect(
    "ask checks the user's allowance, then asks the user's chat, storing the message",
    () => {
      const checked = Ref.makeUnsafe<ReadonlyArray<UserId>>([])
      const messages = recordMessageWrites()
      const runs = recordRunWrites()
      const events = recordMessages(chatQueues)
      return Effect.gen(function* () {
        const userChats = yield* UserChatService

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
              usages: Layer.mock(UserLlmUsageService, {
                ensureBelowAllowance: (userId) =>
                  Ref.update(checked, (all) => Arr.append(all, userId)),
              }),
            },
          ),
        ),
      )
    },
  )

  it.effect.each<{
    readonly name: string
    readonly call: (users: UserChatService['Service']) => Effect.Effect<unknown, unknown>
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
    '$name of a user past their allowance fails with LlmUsageLimitReachedError, storing nothing',
    ({ call }) =>
      Effect.gen(function* () {
        const userChats = yield* UserChatService

        const error = yield* call(userChats).pipe(Effect.flip)

        assert.strictEqual(error, limitReached)
      }).pipe(
        Effect.provide(
          layerChatTest(
            { chats: { selectOne: encodeRow(Chat)(failedChat) } },
            {
              usages: Layer.mock(UserLlmUsageService, {
                ensureBelowAllowance: () => Effect.fail(limitReached),
              }),
            },
          ),
        ),
      ),
  )
})
