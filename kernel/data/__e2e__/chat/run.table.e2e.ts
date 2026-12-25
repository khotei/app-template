import { eq } from 'drizzle-orm'

import { assert, describe, it } from '@effect/vitest'
import { Effect, Schema, type Types } from 'effect'

import { flipSqlError } from '@app-template/packages/db/testing/e2e'
import { assertSchemaEquals } from '@app-template/packages/testing'

import { chats } from '#kernel/data/chat/chat.table'
import { messages } from '#kernel/data/chat/message.table'
import { RunColumns, runs } from '#kernel/data/chat/run.table'
import { DatabaseClient } from '#kernel/data/database.client'
import { users } from '#kernel/data/user/user.table'
import { DatabaseClientTest } from '#testing/data/e2e/database.test-layer'

const createdAt = new Date('2026-11-09T00:00:00.123Z')
const updatedAt = new Date('2026-11-09T00:00:01.456Z')

const userId = '0192d4e0-7b3a-7c00-8000-000000000090'
const strangerId = '0192d4e0-7b3a-7c00-8000-00000000008f'
const chatId = '0192d4e0-7b3a-7c00-8000-000000000091'
const userMessageId = '0192d4e0-7b3a-7c00-8000-000000000092'
const otherChatId = '0192d4e0-7b3a-7c00-8000-00000000009a'
const replyId = '0192d4e0-7b3a-7c00-8000-00000000009b'

const usage = {
  cacheReadTokens: 100,
  cacheWriteTokens: 20,
  model: 'claude-sonnet-5-5',
  outputTokens: 5,
  promptTokens: 130,
} as const

type RunRow = RunColumns

const run = (
  id: string,
  fields: Types.Simplify<
    Partial<
      Pick<RunRow, 'assistantMessageId' | 'chatId' | 'failure' | 'status' | 'usage' | 'userId'>
    >
  > = {},
): RunRow => ({
  assistantMessageId: null,
  chatId,
  createdAt,
  failure: null,
  id,
  status: 'queued',
  updatedAt,
  usage: null,
  userId,
  userMessageId,
  ...fields,
})

/**
 * Two chats of one user, the first with the user's message and an assistant's reply, beside a
 * stranger with no chat.
 */
const insertMessages = Effect.gen(function* () {
  const db = yield* DatabaseClient

  yield* db.insert(users).values([
    { createdAt: new Date(0), id: userId },
    { createdAt: new Date(0), id: strangerId },
  ])
  yield* db.insert(chats).values([
    { createdAt, id: chatId, title: null, updatedAt, userId },
    { createdAt, id: otherChatId, title: null, updatedAt, userId },
  ])
  yield* db.insert(messages).values([
    { author: 'user', chatId, createdAt, id: userMessageId, text: 'Hi', userId },
    { author: 'assistant', chatId, createdAt, id: replyId, text: 'Hello', userId },
  ])
})

const selectRuns = Effect.gen(function* () {
  const db = yield* DatabaseClient
  const rows = yield* db.select().from(runs).orderBy(runs.id)
  return yield* Schema.decodeEffect(Schema.Array(RunColumns))(rows)
})

describe('runs', () => {
  it.effect('reads back a queued Run beside a completed one of the same message', () =>
    Effect.gen(function* () {
      const completed = run('0192d4e0-7b3a-7c00-8000-000000000093', {
        assistantMessageId: replyId,
        status: 'completed',
        usage,
      })
      const queued = run('0192d4e0-7b3a-7c00-8000-000000000094')

      const db = yield* DatabaseClient
      yield* insertMessages
      yield* db.insert(runs).values(completed)

      yield* db.insert(runs).values(queued)

      const selected = yield* selectRuns
      assertSchemaEquals(Schema.Array(RunColumns), selected, [completed, queued])
    }).pipe(Effect.provide(DatabaseClientTest)),
  )

  it.effect('refuses a second active Run in a chat through the partial unique index', () =>
    Effect.gen(function* () {
      const db = yield* DatabaseClient
      yield* insertMessages
      yield* db.insert(runs).values(run('0192d4e0-7b3a-7c00-8000-000000000095'))

      const error = yield* flipSqlError(
        db.insert(runs).values(run('0192d4e0-7b3a-7c00-8000-000000000096', { status: 'started' })),
      )

      assert.strictEqual(error.reason._tag, 'UniqueViolation')
      assert.include(String(error.reason.cause), 'runs_chat_id_active_index')
    }).pipe(Effect.provide(DatabaseClientTest)),
  )

  it.effect.each([
    {
      check: 'runs_assistant_message_id_check',
      name: 'a completed Run without its reply',
      row: { status: 'completed', usage },
    },
    {
      check: 'runs_assistant_message_id_check',
      name: 'a queued Run naming a reply',
      row: { assistantMessageId: replyId },
    },
    {
      check: 'runs_usage_check',
      name: 'a completed Run without its usage',
      row: { assistantMessageId: replyId, status: 'completed' },
    },
    {
      check: 'runs_usage_check',
      name: 'a queued Run holding a usage',
      row: { usage },
    },
    {
      check: 'runs_failure_check',
      name: 'a failed Run without its failure',
      row: { status: 'failed' },
    },
    {
      check: 'runs_failure_check',
      name: 'a queued Run holding a failure',
      row: { failure: { cause: 'x' } },
    },
  ] as const)('refuses $name through $check', ({ row, check }) =>
    Effect.gen(function* () {
      const db = yield* DatabaseClient
      yield* insertMessages

      const error = yield* flipSqlError(
        db.insert(runs).values(run('0192d4e0-7b3a-7c00-8000-000000000097', row)),
      )

      assert.strictEqual(error.reason._tag, 'ConstraintError')
      assert.include(String(error.reason.cause), check)
    }).pipe(Effect.provide(DatabaseClientTest)),
  )

  it.effect('refuses a second Run naming the same reply', () =>
    Effect.gen(function* () {
      const db = yield* DatabaseClient
      const completed = { assistantMessageId: replyId, status: 'completed', usage } as const
      yield* insertMessages
      yield* db.insert(runs).values(run('0192d4e0-7b3a-7c00-8000-000000000098', completed))

      const error = yield* flipSqlError(
        db.insert(runs).values(run('0192d4e0-7b3a-7c00-8000-000000000099', completed)),
      )

      assert.strictEqual(error.reason._tag, 'UniqueViolation')
      assert.include(String(error.reason.cause), 'runs_assistant_message_id_unique')
    }).pipe(Effect.provide(DatabaseClientTest)),
  )

  it.effect("refuses a Run in another chat than its message's through the key over both", () =>
    Effect.gen(function* () {
      const db = yield* DatabaseClient
      yield* insertMessages

      const error = yield* flipSqlError(
        db
          .insert(runs)
          .values(run('0192d4e0-7b3a-7c00-8000-00000000009c', { chatId: otherChatId })),
      )

      assert.strictEqual(error.reason._tag, 'ConstraintError')
      assert.include(String(error.reason.cause), 'runs_user_message_id_chat_id_fk')
    }).pipe(Effect.provide(DatabaseClientTest)),
  )

  it.effect('refuses a Run in a chat no row holds through its key', () =>
    Effect.gen(function* () {
      const db = yield* DatabaseClient
      yield* insertMessages

      const error = yield* flipSqlError(
        db.insert(runs).values(
          run('0192d4e0-7b3a-7c00-8000-00000000009d', {
            chatId: '0192d4e0-7b3a-7c00-8000-00000000009f',
          }),
        ),
      )

      assert.strictEqual(error.reason._tag, 'ConstraintError')
      assert.include(String(error.reason.cause), 'runs_chat_id_user_id_fk')
    }).pipe(Effect.provide(DatabaseClientTest)),
  )

  it.effect("refuses a Run of another user than its chat's through the key over both", () =>
    Effect.gen(function* () {
      const db = yield* DatabaseClient
      yield* insertMessages

      const error = yield* flipSqlError(
        db.insert(runs).values(run('0192d4e0-7b3a-7c00-8000-00000000008e', { userId: strangerId })),
      )

      assert.strictEqual(error.reason._tag, 'ConstraintError')
      assert.include(String(error.reason.cause), 'runs_chat_id_user_id_fk')
    }).pipe(Effect.provide(DatabaseClientTest)),
  )

  it.effect(
    'refuses a completed Run naming a reply of another chat through the key over both',
    () =>
      Effect.gen(function* () {
        const db = yield* DatabaseClient
        const otherReplyId = '0192d4e0-7b3a-7c00-8000-0000000000a4'
        yield* insertMessages
        yield* db.insert(messages).values({
          author: 'assistant',
          chatId: otherChatId,
          createdAt,
          id: otherReplyId,
          text: 'Hello',
          userId,
        })

        const error = yield* flipSqlError(
          db.insert(runs).values(
            run('0192d4e0-7b3a-7c00-8000-0000000000a5', {
              assistantMessageId: otherReplyId,
              status: 'completed',
              usage,
            }),
          ),
        )

        assert.strictEqual(error.reason._tag, 'ConstraintError')
        assert.include(String(error.reason.cause), 'runs_assistant_message_id_chat_id_fk')
      }).pipe(Effect.provide(DatabaseClientTest)),
  )

  it.effect('refuses a completed Run naming a reply no row holds through its key', () =>
    Effect.gen(function* () {
      const db = yield* DatabaseClient
      yield* insertMessages

      const error = yield* flipSqlError(
        db.insert(runs).values(
          run('0192d4e0-7b3a-7c00-8000-00000000009e', {
            assistantMessageId: '0192d4e0-7b3a-7c00-8000-0000000000a0',
            status: 'completed',
            usage,
          }),
        ),
      )

      assert.strictEqual(error.reason._tag, 'ConstraintError')
      assert.include(String(error.reason.cause), 'runs_assistant_message_id_chat_id_fk')
    }).pipe(Effect.provide(DatabaseClientTest)),
  )

  it.effect("drops a Run with its assistant's message", () =>
    Effect.gen(function* () {
      const db = yield* DatabaseClient
      yield* insertMessages
      yield* db.insert(runs).values(
        run('0192d4e0-7b3a-7c00-8000-0000000000a6', {
          assistantMessageId: replyId,
          status: 'completed',
          usage,
        }),
      )

      yield* db.delete(messages).where(eq(messages.id, replyId))

      assertSchemaEquals(Schema.Array(RunColumns), yield* selectRuns, [])
    }).pipe(Effect.provide(DatabaseClientTest)),
  )

  it.effect("drops a chat's Runs with the chat", () =>
    Effect.gen(function* () {
      const db = yield* DatabaseClient
      yield* insertMessages
      yield* db.insert(runs).values(run('0192d4e0-7b3a-7c00-8000-0000000000a9'))

      yield* db.delete(chats).where(eq(chats.id, chatId))

      assertSchemaEquals(Schema.Array(RunColumns), yield* selectRuns, [])
    }).pipe(Effect.provide(DatabaseClientTest)),
  )

  it.effect("drops a user message's Runs with the message", () =>
    Effect.gen(function* () {
      const db = yield* DatabaseClient
      yield* insertMessages
      yield* db.insert(runs).values(
        run('0192d4e0-7b3a-7c00-8000-0000000000a7', {
          assistantMessageId: replyId,
          status: 'completed',
          usage,
        }),
      )
      yield* db.insert(runs).values(run('0192d4e0-7b3a-7c00-8000-0000000000a8'))

      yield* db.delete(messages).where(eq(messages.id, userMessageId))

      assertSchemaEquals(Schema.Array(RunColumns), yield* selectRuns, [])
    }).pipe(Effect.provide(DatabaseClientTest)),
  )
})
