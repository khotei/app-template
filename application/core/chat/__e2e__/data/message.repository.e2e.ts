import { assert, describe, it } from '@effect/vitest'
import { DateTime, Effect, Layer, Option, Schema, Struct } from 'effect'

import type { RunColumns } from '@app-template/kernel/data'
import { chats, DatabaseClient, users } from '@app-template/kernel/data'
import { DatabaseClientTest } from '@app-template/kernel/data/testing/e2e'
import { assertSchemaEquals } from '@app-template/packages/testing'

import { MessageEntity } from '#chat/data/message.entity'
import { MessageRepository } from '#chat/data/message.repository'
import { RunRepository } from '#chat/data/run.repository'

const RepositoriesTest = Layer.mergeAll(MessageRepository.layer, RunRepository.layer).pipe(
  Layer.provideMerge(DatabaseClientTest),
)

const createdAt = DateTime.toDateUtc(DateTime.makeUnsafe('2026-10-18T00:00:00.123Z'))

const parentCreatedAt = DateTime.toDateUtc(DateTime.makeUnsafe(0))

const at = (seconds: number) =>
  DateTime.toDateUtc(DateTime.makeUnsafe(createdAt.getTime() + seconds * 1000))

const userId = '0192d4e0-7b3a-7c00-8000-000000000010'

const userMessage = (id: string, { chatId, seconds = 0 }: { chatId: string; seconds?: number }) =>
  ({
    id,
    chatId,
    userId,
    author: 'user',
    text: 'Hi',
    createdAt: at(seconds),
    run: null,
  }) satisfies MessageEntity

const run = (
  id: string,
  answered: MessageEntity,
  {
    status = 'queued',
    seconds = 0,
  }: Partial<{ status: 'failed' | 'queued'; seconds: number }> = {},
) =>
  ({
    id,
    ...Struct.pick(answered, ['chatId', 'userId']),
    userMessageId: answered.id,
    status,
    failure: (
      {
        queued: null,
        failed: { cause: '529 overloaded' },
      } as const
    )[status],
    assistantMessageId: null,
    usage: null,
    createdAt: at(seconds),
    updatedAt: at(seconds),
  }) satisfies RunColumns

const Messages = Schema.Array(MessageEntity)

const SelectedMessage = Schema.Option(MessageEntity)

describe('MessageRepository', () => {
  it.effect("selects the chat's messages in creation order, not id order", () =>
    Effect.gen(function* () {
      const db = yield* DatabaseClient
      const messages = yield* MessageRepository
      const chatId = '0192d4e0-7b3a-7c00-8000-000000000040'
      const other = '0192d4e0-7b3a-7c00-8000-000000000041'
      const question = userMessage('0192d4e0-7b3a-7c00-8000-000000000052', { chatId })
      const followUp = userMessage('0192d4e0-7b3a-7c00-8000-000000000051', { chatId, seconds: 1 })
      yield* db.insert(users).values({ id: userId, createdAt: parentCreatedAt })
      yield* db.insert(chats).values([
        { id: chatId, userId, title: null, createdAt: parentCreatedAt, updatedAt: parentCreatedAt },
        { id: other, userId, title: null, createdAt: parentCreatedAt, updatedAt: parentCreatedAt },
      ])
      yield* Effect.forEach(
        [
          question,
          userMessage('0192d4e0-7b3a-7c00-8000-000000000050', { chatId: other }),
          followUp,
        ],
        (each) => messages.insert(each),
        { discard: true },
      )

      assertSchemaEquals(Messages, yield* messages.selectMany({ chatId }), [question, followUp])
    }).pipe(Effect.provide(RepositoriesTest)),
  )

  it.effect(
    "selectMany bounded by two ids reads the chat's messages from the first to the second",
    () =>
      Effect.gen(function* () {
        const db = yield* DatabaseClient
        const messages = yield* MessageRepository
        const chatId = '0192d4e0-7b3a-7c00-8000-000000000042'
        const first = userMessage('0192d4e0-7b3a-7c00-8000-000000000053', { chatId })
        const second = userMessage('0192d4e0-7b3a-7c00-8000-000000000054', { chatId, seconds: 1 })
        const third = userMessage('0192d4e0-7b3a-7c00-8000-000000000055', { chatId, seconds: 2 })
        yield* db.insert(users).values({ id: userId, createdAt: parentCreatedAt })
        yield* db.insert(chats).values({
          id: chatId,
          userId,
          title: null,
          createdAt: parentCreatedAt,
          updatedAt: parentCreatedAt,
        })
        const fourth = userMessage('0192d4e0-7b3a-7c00-8000-000000000056', { chatId, seconds: 3 })
        yield* Effect.forEach([first, second, third, fourth], (each) => messages.insert(each), {
          discard: true,
        })

        const middle = yield* messages.selectMany({
          chatId,
          id: { gte: second.id, lte: third.id },
        })

        assertSchemaEquals(Messages, middle, [second, third])
      }).pipe(Effect.provide(RepositoriesTest)),
  )

  it.effect("selectOne reads another chat's message or another user's as none", () =>
    Effect.gen(function* () {
      const db = yield* DatabaseClient
      const messages = yield* MessageRepository
      const chatId = '0192d4e0-7b3a-7c00-8000-00000000004c'
      const other = '0192d4e0-7b3a-7c00-8000-00000000004d'
      const strangerId = '0192d4e0-7b3a-7c00-8000-000000000011'
      const question = userMessage('0192d4e0-7b3a-7c00-8000-00000000005e', { chatId })
      yield* db.insert(users).values({ id: userId, createdAt: parentCreatedAt })
      yield* db.insert(chats).values([
        { id: chatId, userId, title: null, createdAt: parentCreatedAt, updatedAt: parentCreatedAt },
        { id: other, userId, title: null, createdAt: parentCreatedAt, updatedAt: parentCreatedAt },
      ])
      yield* messages.insert(question)

      const owned = yield* messages.selectOne({ id: question.id, chatId, userId })
      const elsewhere = yield* messages.selectOne({ id: question.id, chatId: other })
      const foreign = yield* messages.selectOne({ id: question.id, userId: strangerId })

      assertSchemaEquals(SelectedMessage, owned, Option.some(question))
      assert.deepStrictEqual([elsewhere, foreign], [Option.none(), Option.none()])
    }).pipe(Effect.provide(RepositoriesTest)),
  )

  it.effect("selectOne by chatId reads the chat's first message, none for an empty chat", () =>
    Effect.gen(function* () {
      const db = yield* DatabaseClient
      const messages = yield* MessageRepository
      const chatId = '0192d4e0-7b3a-7c00-8000-00000000004a'
      const empty = '0192d4e0-7b3a-7c00-8000-00000000004b'
      const first = userMessage('0192d4e0-7b3a-7c00-8000-00000000005f', { chatId })
      yield* db.insert(users).values({ id: userId, createdAt: parentCreatedAt })
      yield* db.insert(chats).values([
        { id: chatId, userId, title: null, createdAt: parentCreatedAt, updatedAt: parentCreatedAt },
        { id: empty, userId, title: null, createdAt: parentCreatedAt, updatedAt: parentCreatedAt },
      ])
      yield* messages.insert(
        userMessage('0192d4e0-7b3a-7c00-8000-00000000005d', { chatId, seconds: 1 }),
      )
      yield* messages.insert(first)

      assertSchemaEquals(SelectedMessage, yield* messages.selectOne({ chatId }), Option.some(first))
      assert.deepStrictEqual(yield* messages.selectOne({ chatId: empty }), Option.none())
    }).pipe(Effect.provide(RepositoriesTest)),
  )

  it.effect(
    "reads a user's message with the newest Run that answers it, a reply with the Run that wrote it",
    () =>
      Effect.gen(function* () {
        const db = yield* DatabaseClient
        const messages = yield* MessageRepository
        const runs = yield* RunRepository
        const chatId = '0192d4e0-7b3a-7c00-8000-000000000048'
        const question = userMessage('0192d4e0-7b3a-7c00-8000-000000000060', { chatId })
        const reply = {
          ...userMessage('0192d4e0-7b3a-7c00-8000-000000000061', { chatId, seconds: 2 }),
          author: 'assistant',
          text: 'Hello',
        } satisfies MessageEntity
        const failed = run('0192d4e0-7b3a-7c00-8000-000000000070', question, { status: 'failed' })
        const retry = run('0192d4e0-7b3a-7c00-8000-000000000071', question, { seconds: 1 })
        const done = {
          ...retry,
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
        yield* db.insert(users).values({ id: userId, createdAt: parentCreatedAt })
        yield* db.insert(chats).values({
          id: chatId,
          userId,
          title: null,
          createdAt: parentCreatedAt,
          updatedAt: parentCreatedAt,
        })
        yield* messages.insert(question)
        yield* Effect.forEach([failed, retry], (run) => runs.insert(run), { discard: true })
        yield* messages.insert(reply)
        yield* runs.update(done, { id: retry.id, status: 'queued' })

        assertSchemaEquals(Messages, yield* messages.selectMany({ chatId }), [
          { ...question, run: done },
          { ...reply, run: done },
        ])
      }).pipe(Effect.provide(RepositoriesTest)),
  )
})
