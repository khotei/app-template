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

import { MessageRepository } from '#chat/infra/data/message.repository'
import { RunRepository } from '#chat/infra/data/run.repository'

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
  author: 'user',
  chatId,
  createdAt,
  id: userMessageId,
  text: 'Hi',
  userId,
} satisfies MessageColumns

type RunRow = RunColumns

const run = (
  id: string,
  fields: Types.Simplify<
    Partial<Pick<RunRow, 'assistantMessageId' | 'failure' | 'status' | 'usage'>>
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

const SelectedRun = Schema.Option(RunColumns)

/** The user, the chat and the user message a Run answers. */
const insertUserMessage = Effect.gen(function* () {
  const db = yield* DatabaseClient
  yield* db.insert(users).values({ createdAt: userCreatedAt, id: userId })
  yield* db.insert(chats).values({ createdAt, id: chatId, title: null, updatedAt, userId })
  yield* db.insert(messageTable).values(userMessage)
})

describe('RunRepository', () => {
  it.effect('selects a Run by id for its owner, none for a stranger', () =>
    Effect.gen(function* () {
      const _db = yield* DatabaseClient
      const runs = yield* RunRepository
      const queued = run('0192d4e0-7b3a-7c00-8000-0000000000a3')
      const strangerId = '0192d4e0-7b3a-7c00-8000-0000000000af'
      yield* insertUserMessage
      yield* runs.insert(queued)

      const owned = yield* runs.selectOne({ id: queued.id, userId })
      const foreign = yield* runs.selectOne({ id: queued.id, userId: strangerId })

      assertSchemaEquals(SelectedRun, owned, Option.some(queued))
      assert.deepStrictEqual(foreign, Option.none())
    }).pipe(Effect.provide(RepositoryTest)),
  )

  it.effect('selects a Run in one of the statuses its where names, none in another', () =>
    Effect.gen(function* () {
      const _db = yield* DatabaseClient
      const runs = yield* RunRepository
      const queued = run('0192d4e0-7b3a-7c00-8000-0000000000a4')
      yield* insertUserMessage
      yield* runs.insert(queued)

      const active = yield* runs.selectOne({
        id: queued.id,
        status: { in: ['queued', 'started'] },
        userId,
      })
      const settled = yield* runs.selectOne({
        id: queued.id,
        status: { in: ['completed', 'failed'] },
        userId,
      })

      assertSchemaEquals(SelectedRun, active, Option.some(queued))
      assert.deepStrictEqual(settled, Option.none())
    }).pipe(Effect.provide(RepositoryTest)),
  )

  it.effect('selects the Run of the user message its where names, none of another', () =>
    Effect.gen(function* () {
      const _db = yield* DatabaseClient
      const runs = yield* RunRepository
      const queued = run('0192d4e0-7b3a-7c00-8000-0000000000a5')
      const otherMessageId = '0192d4e0-7b3a-7c00-8000-0000000000ae'
      yield* insertUserMessage
      yield* runs.insert(queued)

      const own = yield* runs.selectOne({
        status: { in: ['queued', 'started'] },
        userId,
        userMessageId,
      })
      const other = yield* runs.selectOne({
        status: { in: ['queued', 'started'] },
        userId,
        userMessageId: otherMessageId,
      })

      assertSchemaEquals(SelectedRun, own, Option.some(queued))
      assert.deepStrictEqual(other, Option.none())
    }).pipe(Effect.provide(RepositoryTest)),
  )

  it.effect('update moves a Run under its old status, and dies once that no longer holds', () =>
    Effect.gen(function* () {
      const _db = yield* DatabaseClient
      const runs = yield* RunRepository
      const queued = run('0192d4e0-7b3a-7c00-8000-0000000000a7')
      const failure = { cause: '529 overloaded' } as const
      yield* insertUserMessage
      yield* runs.insert(queued)

      yield* runs.update({ failure, status: 'failed' }, { id: queued.id, status: 'queued' })
      const exit = yield* runs
        .update({ status: 'started' }, { id: queued.id, status: 'queued' })
        .pipe(Effect.exit)

      assert.isTrue(Exit.hasDies(exit))
      assertSchemaEquals(
        SelectedRun,
        yield* runs.selectOne({ id: queued.id, userId }),
        Option.some(run(queued.id, { failure, status: 'failed' })),
      )
    }).pipe(Effect.provide(RepositoryTest)),
  )

  it.effect('selectOne returns a completed Run naming its reply', () =>
    Effect.gen(function* () {
      const _db = yield* DatabaseClient
      const runs = yield* RunRepository
      const messages = yield* MessageRepository
      const queued = run('0192d4e0-7b3a-7c00-8000-0000000000a8')
      const reply = {
        ...userMessage,
        author: 'assistant',
        id: '0192d4e0-7b3a-7c00-8000-0000000000a9',
        text: 'Hello',
      } satisfies MessageColumns
      yield* insertUserMessage
      yield* runs.insert(queued)

      yield* messages.insert(reply)
      const completed = {
        assistantMessageId: reply.id,
        status: 'completed',
        usage: {
          cacheReadTokens: 100,
          cacheWriteTokens: 20,
          model: 'claude-sonnet-5-5',
          outputTokens: 5,
          promptTokens: 130,
        },
      } as const
      yield* runs.update(completed, { id: queued.id, status: 'queued' })

      assertSchemaEquals(
        SelectedRun,
        yield* runs.selectOne({ id: queued.id, userId }),
        Option.some(run(queued.id, completed)),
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
        ({ ...userMessage, chatId: chat.id, id, userId: chat.userId }) satisfies MessageColumns
      const secondMessage = messageIn(secondChat, '0192d4e0-7b3a-7c00-8000-0000000000c1')
      const strangersMessage = messageIn(strangersChat, '0192d4e0-7b3a-7c00-8000-0000000000c2')
      const runOf = (message: MessageColumns, id: string, status: RunRow['status']) => ({
        ...run(
          id,
          status === 'failed' ? { failure: { cause: '529 overloaded' }, status } : { status },
        ),
        ...Struct.pick(message, ['chatId', 'userId']),
        userMessageId: message.id,
      })
      yield* db.insert(users).values([
        { createdAt: userCreatedAt, id: userId },
        { createdAt, id: strangerId },
      ])
      yield* db.insert(chats).values([
        { createdAt, id: chatId, title: null, updatedAt, userId },
        { ...secondChat, createdAt, title: null, updatedAt },
        { ...strangersChat, createdAt, title: null, updatedAt },
      ])
      yield* db.insert(messageTable).values([userMessage, secondMessage, strangersMessage])
      yield* Effect.forEach(
        [
          runOf(userMessage, '0192d4e0-7b3a-7c00-8000-0000000000d1', 'failed'),
          runOf(userMessage, '0192d4e0-7b3a-7c00-8000-0000000000d2', 'queued'),
          runOf(secondMessage, '0192d4e0-7b3a-7c00-8000-0000000000d3', 'started'),
          runOf(strangersMessage, '0192d4e0-7b3a-7c00-8000-0000000000d4', 'queued'),
        ],
        (row) => runs.insert(row),
        { discard: true },
      )

      const active = yield* runs.count({ status: { in: ['queued', 'started'] }, userId })

      assert.strictEqual(active, 2)
    }).pipe(Effect.provide(RepositoryTest)),
  )
})
