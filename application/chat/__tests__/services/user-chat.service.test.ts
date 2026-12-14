import { assert, describe, it } from '@effect/vitest'
import { DateTime, Effect, Option } from 'effect'

import { SchemaCodec } from '@app-template/packages/schema'
import { encodeRow, epoch } from '@app-template/packages/testing'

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
})
