import { assert, describe, it } from '@effect/vitest'
import { DateTime, Effect, Layer, Option, Schema, Struct } from 'effect'

import type { RunColumns } from '@app-template/kernel/data'
import { chats, DatabaseClient, users } from '@app-template/kernel/data'
import { DatabaseClientTest } from '@app-template/kernel/data/testing/e2e'
import { assertSchemaEquals } from '@app-template/packages/testing'

import { MessageEntity, MessageRepository } from '#chat/infra/data/message.repository'
import { RunRepository } from '#chat/infra/data/run.repository'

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
    author: 'user',
    chatId,
    createdAt: at(seconds),
    id,
    run: null,
    text: 'Hi',
    userId,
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
    assistantMessageId: null,
    createdAt: at(seconds),
    failure: (
      {
        failed: { cause: '529 overloaded' },
        queued: null,
      } as const
    )[status],
    status,
    updatedAt: at(seconds),
    usage: null,
    userMessageId: answered.id,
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
      yield* db.insert(users).values({ createdAt: parentCreatedAt, id: userId })
      yield* db.insert(chats).values([
        { createdAt: parentCreatedAt, id: chatId, title: null, updatedAt: parentCreatedAt, userId },
        { createdAt: parentCreatedAt, id: other, title: null, updatedAt: parentCreatedAt, userId },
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

      assertSchemaEquals(Messages, yield* messages.selectMany({ chatId, userId }), [
        question,
        followUp,
      ])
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
        yield* db.insert(users).values({ createdAt: parentCreatedAt, id: userId })
        yield* db.insert(chats).values({
          createdAt: parentCreatedAt,
          id: chatId,
          title: null,
          updatedAt: parentCreatedAt,
          userId,
        })
        const fourth = userMessage('0192d4e0-7b3a-7c00-8000-000000000056', { chatId, seconds: 3 })
        yield* Effect.forEach([first, second, third, fourth], (each) => messages.insert(each), {
          discard: true,
        })

        const middle = yield* messages.selectMany({
          chatId,
          id: { gte: second.id, lte: third.id },
          userId,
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
      yield* db.insert(users).values({ createdAt: parentCreatedAt, id: userId })
      yield* db.insert(chats).values([
        { createdAt: parentCreatedAt, id: chatId, title: null, updatedAt: parentCreatedAt, userId },
        { createdAt: parentCreatedAt, id: other, title: null, updatedAt: parentCreatedAt, userId },
      ])
      yield* messages.insert(question)

      const owned = yield* messages.selectOne({ chatId, id: question.id, userId })
      const elsewhere = yield* messages.selectOne({ chatId: other, id: question.id, userId })
      const foreign = yield* messages.selectOne({
        chatId,
        id: question.id,
        userId: strangerId,
      })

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
      yield* db.insert(users).values({ createdAt: parentCreatedAt, id: userId })
      yield* db.insert(chats).values([
        { createdAt: parentCreatedAt, id: chatId, title: null, updatedAt: parentCreatedAt, userId },
        { createdAt: parentCreatedAt, id: empty, title: null, updatedAt: parentCreatedAt, userId },
      ])
      yield* messages.insert(
        userMessage('0192d4e0-7b3a-7c00-8000-00000000005d', { chatId, seconds: 1 }),
      )
      yield* messages.insert(first)

      assertSchemaEquals(
        SelectedMessage,
        yield* messages.selectOne({ chatId, userId }),
        Option.some(first),
      )
      assert.deepStrictEqual(yield* messages.selectOne({ chatId: empty, userId }), Option.none())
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
        const completed = {
          ...retry,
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
        yield* db.insert(users).values({ createdAt: parentCreatedAt, id: userId })
        yield* db.insert(chats).values({
          createdAt: parentCreatedAt,
          id: chatId,
          title: null,
          updatedAt: parentCreatedAt,
          userId,
        })
        yield* messages.insert(question)
        yield* Effect.forEach([failed, retry], (run) => runs.insert(run), { discard: true })
        yield* messages.insert(reply)
        yield* runs.update(completed, { id: retry.id, status: 'queued' })

        assertSchemaEquals(Messages, yield* messages.selectMany({ chatId, userId }), [
          { ...question, run: completed },
          { ...reply, run: completed },
        ])
      }).pipe(Effect.provide(RepositoriesTest)),
  )
})
