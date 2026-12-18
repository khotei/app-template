import { assert, describe, it } from '@effect/vitest'
import { eq } from 'drizzle-orm'
import { Effect, Schema } from 'effect'

import { flipSqlError } from '@app-template/packages/db/testing/e2e'
import { assertSchemaEquals } from '@app-template/packages/testing'

import { chats } from '#kernel/data/chat/chat.table'
import { MessageColumns, messages } from '#kernel/data/chat/message.table'
import { DatabaseClient } from '#kernel/data/database.client'
import { users } from '#kernel/data/user/user.table'
import { DatabaseClientTest } from '#testing/data/e2e/database.test-layer'

const createdAt = new Date('2026-10-18T00:00:00.123Z')

const userId = '0192d4e0-7b3a-7c00-8000-000000000072'
const strangerId = '0192d4e0-7b3a-7c00-8000-000000000073'
const chatId = '0192d4e0-7b3a-7c00-8000-000000000071'

const message = {
  id: '0192d4e0-7b3a-7c00-8000-000000000070',
  chatId,
  userId,
  author: 'user',
  text: 'Hi',
  createdAt,
} satisfies MessageColumns

/** The message's user and chat, the rows a message's insert names. */
const insertChat = Effect.gen(function* () {
  const db = yield* DatabaseClient

  yield* db.insert(users).values({ id: userId, createdAt: new Date(0) })
  yield* db
    .insert(chats)
    .values({ id: chatId, userId, title: null, createdAt, updatedAt: createdAt })
})

describe('messages', () => {
  it.effect.each([
    { name: 'spaces', text: '  ' },
    { name: 'a tab and a line break', text: '\t\n' },
    { name: 'a no-break space', text: '\u00a0' },
  ])('refuses a text of $name alone through its check', ({ text }) =>
    Effect.gen(function* () {
      const db = yield* DatabaseClient
      yield* insertChat

      const error = yield* flipSqlError(db.insert(messages).values({ ...message, text }))

      assert.strictEqual(error.reason._tag, 'ConstraintError')
      assert.include(String(error.reason.cause), 'messages_text_check')
    }).pipe(Effect.provide(DatabaseClientTest)),
  )

  it.effect("accepts a text of U+0085, which JavaScript's trim keeps", () =>
    Effect.gen(function* () {
      const db = yield* DatabaseClient
      yield* insertChat

      yield* db.insert(messages).values({ ...message, text: '\u0085' })
    }).pipe(Effect.provide(DatabaseClientTest)),
  )

  it.effect("drops a chat's messages with the chat", () =>
    Effect.gen(function* () {
      const db = yield* DatabaseClient
      yield* insertChat
      yield* db.insert(messages).values(message)

      yield* db.delete(chats).where(eq(chats.id, chatId))

      const rows = yield* db.select().from(messages)
      assertSchemaEquals(Schema.Array(MessageColumns), rows, [])
    }).pipe(Effect.provide(DatabaseClientTest)),
  )

  it.effect('refuses a message in a chat no row holds through its key', () =>
    Effect.gen(function* () {
      const db = yield* DatabaseClient

      const error = yield* flipSqlError(db.insert(messages).values(message))

      assert.strictEqual(error.reason._tag, 'ConstraintError')
      assert.include(String(error.reason.cause), 'messages_chat_id_user_id_fk')
    }).pipe(Effect.provide(DatabaseClientTest)),
  )

  it.effect("refuses a message of another user than its chat's through the key over both", () =>
    Effect.gen(function* () {
      const db = yield* DatabaseClient
      yield* db.insert(users).values([
        { id: userId, createdAt: new Date(0) },
        { id: strangerId, createdAt: new Date(0) },
      ])
      yield* db
        .insert(chats)
        .values({ id: chatId, userId, title: null, createdAt, updatedAt: createdAt })

      const error = yield* flipSqlError(
        db.insert(messages).values({ ...message, userId: strangerId }),
      )

      assert.strictEqual(error.reason._tag, 'ConstraintError')
      assert.include(String(error.reason.cause), 'messages_chat_id_user_id_fk')
    }).pipe(Effect.provide(DatabaseClientTest)),
  )
})
