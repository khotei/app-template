import { assert, describe, it } from '@effect/vitest'
import { DateTime, Effect, Exit, Layer, Option, Schema, Struct, type Types } from 'effect'

import {
  chats,
  DatabaseClient,
  type MessageColumns,
  messages as messageTable,
  RunColumns,
  users,
} from '@app-template/kernel/data'
import { DatabaseClientTest } from '@app-template/kernel/data/testing/e2e'
import { assertSchemaEquals } from '@app-template/packages/testing'

import { MessageRepository } from '#chat/data/message.repository'
import { RunRepository } from '#chat/data/run.repository'

const RepositoryTest = Layer.mergeAll(RunRepository.layer, MessageRepository.layer).pipe(
  Layer.provideMerge(DatabaseClientTest),
)

const createdAt = DateTime.toDateUtc(DateTime.makeUnsafe('2026-11-09T00:00:00.123Z'))
const updatedAt = createdAt

const userCreatedAt = DateTime.toDateUtc(DateTime.makeUnsafe(0))

const userId = '0192d4e0-7b3a-7c00-8000-0000000000a0'
const chatId = '0192d4e0-7b3a-7c00-8000-0000000000a1'
const userMessageId = '0192d4e0-7b3a-7c00-8000-0000000000a2'

const userMessage = {
  id: userMessageId,
  chatId,
  userId,
  author: 'user',
  text: 'Hi',
  createdAt,
} satisfies MessageColumns

type RunRow = RunColumns

const run = (
  id: string,
  fields: Types.Simplify<
    Partial<Pick<RunRow, 'status' | 'failure' | 'assistantMessageId' | 'usage'>>
  > = {},
): RunRow => ({
  id,
  chatId,
  userId,
  userMessageId,
  status: 'queued',
  failure: null,
  assistantMessageId: null,
  usage: null,
  createdAt,
  updatedAt,
  ...fields,
})

const SelectedRun = Schema.Option(RunColumns)

describe('RunRepository', () => {
  it.effect('selects a Run by id for its owner, none for a stranger', () =>
    Effect.gen(function* () {
      const db = yield* DatabaseClient
      const runs = yield* RunRepository
      const queued = run('0192d4e0-7b3a-7c00-8000-0000000000a3')
      const strangerId = '0192d4e0-7b3a-7c00-8000-0000000000af'
      yield* db.insert(users).values({ id: userId, createdAt: userCreatedAt })
      yield* db.insert(chats).values({ id: chatId, userId, title: null, createdAt, updatedAt })
      yield* db.insert(messageTable).values(userMessage)
      yield* runs.insert(queued)

      const owned = yield* runs.selectOne({ id: queued.id, userId })
      const foreign = yield* runs.selectOne({ id: queued.id, userId: strangerId })

      assertSchemaEquals(SelectedRun, owned, Option.some(queued))
      assert.deepStrictEqual(foreign, Option.none())
    }).pipe(Effect.provide(RepositoryTest)),
  )

  it.effect('selects a Run in one of the statuses its where names, none in another', () =>
    Effect.gen(function* () {
      const db = yield* DatabaseClient
      const runs = yield* RunRepository
      const queued = run('0192d4e0-7b3a-7c00-8000-0000000000a4')
      yield* db.insert(users).values({ id: userId, createdAt: userCreatedAt })
      yield* db.insert(chats).values({ id: chatId, userId, title: null, createdAt, updatedAt })
      yield* db.insert(messageTable).values(userMessage)
      yield* runs.insert(queued)

      const active = yield* runs.selectOne({
        id: queued.id,
        status: { in: ['queued', 'generating'] },
      })
      const settled = yield* runs.selectOne({ id: queued.id, status: { in: ['done', 'failed'] } })

      assertSchemaEquals(SelectedRun, active, Option.some(queued))
      assert.deepStrictEqual(settled, Option.none())
    }).pipe(Effect.provide(RepositoryTest)),
  )

  it.effect('selects the Run of the user message its where names, none of another', () =>
    Effect.gen(function* () {
      const db = yield* DatabaseClient
      const runs = yield* RunRepository
      const queued = run('0192d4e0-7b3a-7c00-8000-0000000000a5')
      const otherMessageId = '0192d4e0-7b3a-7c00-8000-0000000000ae'
      yield* db.insert(users).values({ id: userId, createdAt: userCreatedAt })
      yield* db.insert(chats).values({ id: chatId, userId, title: null, createdAt, updatedAt })
      yield* db.insert(messageTable).values(userMessage)
      yield* runs.insert(queued)

      const own = yield* runs.selectOne({ userMessageId, status: { in: ['queued', 'generating'] } })
      const other = yield* runs.selectOne({
        userMessageId: otherMessageId,
        status: { in: ['queued', 'generating'] },
      })

      assertSchemaEquals(SelectedRun, own, Option.some(queued))
      assert.deepStrictEqual(other, Option.none())
    }).pipe(Effect.provide(RepositoryTest)),
  )

  it.effect('update moves a Run under its old status, and dies once that no longer holds', () =>
    Effect.gen(function* () {
      const db = yield* DatabaseClient
      const runs = yield* RunRepository
      const queued = run('0192d4e0-7b3a-7c00-8000-0000000000a7')
      const failure = { cause: '529 overloaded' } as const
      yield* db.insert(users).values({ id: userId, createdAt: userCreatedAt })
      yield* db.insert(chats).values({ id: chatId, userId, title: null, createdAt, updatedAt })
      yield* db.insert(messageTable).values(userMessage)
      yield* runs.insert(queued)

      yield* runs.update({ status: 'failed', failure }, { id: queued.id, status: 'queued' })

      const exit = yield* runs
        .update({ status: 'generating' }, { id: queued.id, status: 'queued' })
        .pipe(Effect.exit)

      assert.isTrue(Exit.hasDies(exit))
      assertSchemaEquals(
        SelectedRun,
        yield* runs.selectOne({ id: queued.id }),
        Option.some(run(queued.id, { status: 'failed', failure })),
      )
    }).pipe(Effect.provide(RepositoryTest)),
  )

  it.effect('selectOne returns a done Run naming its reply', () =>
    Effect.gen(function* () {
      const db = yield* DatabaseClient
      const runs = yield* RunRepository
      const messages = yield* MessageRepository
      const queued = run('0192d4e0-7b3a-7c00-8000-0000000000a8')
      const reply = {
        ...userMessage,
        id: '0192d4e0-7b3a-7c00-8000-0000000000a9',
        author: 'assistant',
        text: 'Hello',
      } satisfies MessageColumns
      yield* db.insert(users).values({ id: userId, createdAt: userCreatedAt })
      yield* db.insert(chats).values({ id: chatId, userId, title: null, createdAt, updatedAt })
      yield* db.insert(messageTable).values(userMessage)
      yield* runs.insert(queued)

      yield* messages.insert(reply)
      const done = {
        status: 'done',
        assistantMessageId: reply.id,
        usage: {
          model: 'claude-sonnet-5-5',
          promptTokens: 130,
          outputTokens: 5,
          cacheReadTokens: 100,
          cacheWriteTokens: 20,
        },
      } as const
      yield* runs.update(done, { id: queued.id, status: 'queued' })

      assertSchemaEquals(
        SelectedRun,
        yield* runs.selectOne({ id: queued.id }),
        Option.some(run(queued.id, done)),
      )
    }).pipe(Effect.provide(RepositoryTest)),
  )

  it.effect("counts the one user's Runs in the statuses its where lists, no other's", () =>
    Effect.gen(function* () {
      const db = yield* DatabaseClient
      const runs = yield* RunRepository
      const strangerId = '0192d4e0-7b3a-7c00-8000-0000000000bf'
      const secondChat = { id: '0192d4e0-7b3a-7c00-8000-0000000000b1', userId }
      const strangersChat = { id: '0192d4e0-7b3a-7c00-8000-0000000000b2', userId: strangerId }
      const messageIn = (chat: { readonly id: string; readonly userId: string }, id: string) =>
        ({ ...userMessage, id, chatId: chat.id, userId: chat.userId }) satisfies MessageColumns
      const secondMessage = messageIn(secondChat, '0192d4e0-7b3a-7c00-8000-0000000000c1')
      const strangersMessage = messageIn(strangersChat, '0192d4e0-7b3a-7c00-8000-0000000000c2')
      const runOf = (message: MessageColumns, id: string, status: RunRow['status']) => ({
        ...run(
          id,
          status === 'failed' ? { status, failure: { cause: '529 overloaded' } } : { status },
        ),
        ...Struct.pick(message, ['chatId', 'userId']),
        userMessageId: message.id,
      })
      yield* db.insert(users).values([
        { id: userId, createdAt: userCreatedAt },
        { id: strangerId, createdAt },
      ])
      yield* db.insert(chats).values([
        { id: chatId, userId, title: null, createdAt, updatedAt },
        { ...secondChat, title: null, createdAt, updatedAt },
        { ...strangersChat, title: null, createdAt, updatedAt },
      ])
      yield* db.insert(messageTable).values([userMessage, secondMessage, strangersMessage])
      yield* Effect.forEach(
        [
          runOf(userMessage, '0192d4e0-7b3a-7c00-8000-0000000000d1', 'failed'),
          runOf(userMessage, '0192d4e0-7b3a-7c00-8000-0000000000d2', 'queued'),
          runOf(secondMessage, '0192d4e0-7b3a-7c00-8000-0000000000d3', 'generating'),
          runOf(strangersMessage, '0192d4e0-7b3a-7c00-8000-0000000000d4', 'queued'),
        ],
        (row) => runs.insert(row),
        { discard: true },
      )

      const active = yield* runs.count({ userId, status: { in: ['queued', 'generating'] } })

      assert.strictEqual(active, 2)
    }).pipe(Effect.provide(RepositoryTest)),
  )
})
