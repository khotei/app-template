import { assert, describe, it } from '@effect/vitest'
import { Effect, Option, Schema } from 'effect'

import { SchemaCodec } from '@app-template/packages/schema'
import { encodeRow } from '@app-template/packages/testing'

import { Chat } from '#chat/domain/chat/chat.model'
import { ChatRowMapper } from '#chat/infra/data/chat-row.mapper'
import { chat, completedRun, startedRun, withNewest } from '#testing/chat/chat.test-fixture'

describe('ChatRowMapper', () => {
  describe('toChat', () => {
    it.effect("decodes a chat's row into the chat with its newest Run", () =>
      Effect.gen(function* () {
        const row = yield* encodeRow(Chat)(withNewest(startedRun))()

        const decoded = yield* ChatRowMapper.toChat(row)

        assert.deepStrictEqual(decoded, Option.some(withNewest(startedRun)))
      }),
    )
  })

  describe('toChats', () => {
    it.effect("decodes each chat's row, a chat with no Run among them, in the rows' order", () =>
      Effect.gen(function* () {
        const chats = [withNewest(completedRun), chat]
        const rows = yield* SchemaCodec.encode(Schema.Array(Chat))(chats)

        const decoded = yield* ChatRowMapper.toChats(rows)

        assert.deepStrictEqual(decoded, chats)
      }),
    )
  })
})
