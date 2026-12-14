import { assert, describe, it } from '@effect/vitest'
import { DateTime, Effect, Option } from 'effect'

import { SchemaCodec } from '@app-template/packages/schema'
import { encodeRow, epoch } from '@app-template/packages/testing'

import type { ChatEntitySelectWhere } from '#chat/data/chat.entity'
import { Chat, ChatTitle } from '#chat/domain/chat.model'
import { UserChatService } from '#chat/services/user-chat.service'
import { chat, owner } from '#testing/chat/chat.test-fixture'
import { layerChatTest } from '#testing/chat/chat.test-layer'
import { recordChatWrites } from '#testing/chat/chat-repository.test-fake'

const lisbonWeekend = ChatTitle.make('Lisbon weekend')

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
})
