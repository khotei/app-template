import { assert, describe, it } from '@effect/vitest'
import { Array as Arr, Cause, DateTime, Effect, Layer } from 'effect'
import { TestClock } from 'effect/testing'

import { UserId } from '@app-template/application/user/domain'
import {
  chats,
  DatabaseClient,
  EntityOrder,
  messages as messageTable,
  runs as runTable,
  users,
} from '@app-template/kernel/data'
import { DatabaseClientTest } from '@app-template/kernel/data/testing/e2e'
import { assertSchemaEquals, epoch, isUuidV7 } from '@app-template/packages/testing'

import { ChatId } from '#chat/domain/chat/chat.util'
import {
  AssistantMessage,
  MessageNotFoundError,
  UserMessage,
} from '#chat/domain/message/message.model'
import { MessageId } from '#chat/domain/message/message.util'
import { RunFactory } from '#chat/domain/run/run-factory'
import { RunId } from '#chat/domain/run/run.util'
import { MessageRepository } from '#chat/infra/data/message.repository'
import { RunRepository } from '#chat/infra/data/run.repository'

const RepositoriesTest = Layer.mergeAll(MessageRepository.layer, RunRepository.layer).pipe(
  Layer.provideMerge(DatabaseClientTest),
)

const parentCreatedAt = DateTime.toDateUtc(DateTime.makeUnsafe(0))

const userId = UserId.make('0192d4e0-7b3a-7c00-8000-000000000010')
const strangerId = UserId.make('0192d4e0-7b3a-7c00-8000-000000000011')
const chatId = ChatId.make('0192d4e0-7b3a-7c00-8000-000000000040')
const otherChatId = ChatId.make('0192d4e0-7b3a-7c00-8000-000000000041')

const usage = {
  cacheReadTokens: 100,
  cacheWriteTokens: 20,
  model: 'claude-sonnet-5-5',
  outputTokens: 5,
  promptTokens: 130,
}

/** The user and two chats of theirs. */
const seed = Effect.gen(function* () {
  const db = yield* DatabaseClient
  yield* db.insert(users).values({ createdAt: parentCreatedAt, id: userId })
  yield* db.insert(chats).values(
    Arr.map([chatId, otherChatId], (id) => ({
      createdAt: parentCreatedAt,
      id,
      title: null,
      updatedAt: parentCreatedAt,
      userId,
    })),
  )
})

/** A user's message in `inChat` and its Run, failed so the chat takes another; read back with it. */
const askFailed = Effect.fnUntraced(function* (inChat: ChatId, text: string) {
  const messages = yield* MessageRepository
  const runs = yield* RunRepository
  const asked = yield* messages.insert({ author: 'user', chatId: inChat, text, userId })
  const queued = yield* runs.insert(RunFactory.queue(asked))
  const failed = RunFactory.fail(queued, Cause.fail('529 overloaded'))
  yield* runs.update(failed, { id: queued.id, status: [queued.status] })
  return new UserMessage({ ...asked, run: failed })
})

describe('MessageRepository', () => {
  describe('insert', () => {
    it.effect('mints the id and the time, and returns the message without its Run', () =>
      Effect.gen(function* () {
        const messages = yield* MessageRepository
        yield* seed

        const asked = yield* messages.insert({ author: 'user', chatId, text: 'Hi', userId })

        assert.isTrue(isUuidV7(asked.id))
        assert.deepStrictEqual(asked, {
          author: 'user',
          chatId,
          createdAt: epoch,
          id: asked.id,
          text: 'Hi',
          userId,
        })
      }).pipe(Effect.provide(RepositoriesTest)),
    )
  })

  describe('selectMany', () => {
    it.effect("reads the chat's messages in creation order, not id order", () =>
      Effect.gen(function* () {
        const db = yield* DatabaseClient
        const messages = yield* MessageRepository
        yield* seed
        const later = DateTime.toDateUtc(DateTime.makeUnsafe(1000))
        const question = MessageId.make('0192d4e0-7b3a-7c00-8000-000000000052')
        const followUp = MessageId.make('0192d4e0-7b3a-7c00-8000-000000000051')
        // Seeded by row: an insert mints ids in creation order, which would hide the order read.
        yield* db.insert(messageTable).values([
          { author: 'user', chatId, createdAt: parentCreatedAt, id: question, text: 'Hi', userId },
          { author: 'user', chatId, createdAt: later, id: followUp, text: 'And?', userId },
        ])
        yield* db.insert(runTable).values(
          Arr.map(
            [
              { id: RunId.make('0192d4e0-7b3a-7c00-8000-000000000070'), userMessageId: question },
              { id: RunId.make('0192d4e0-7b3a-7c00-8000-000000000071'), userMessageId: followUp },
            ],
            (run) => ({
              ...run,
              assistantMessageId: null,
              chatId,
              createdAt: parentCreatedAt,
              failure: { cause: '529 overloaded' },
              status: 'failed' as const,
              updatedAt: parentCreatedAt,
              usage: null,
              userId,
            }),
          ),
        )

        assert.deepStrictEqual(
          Arr.map(
            yield* messages.selectMany(
              { chatId, userId },
              { orderBy: EntityOrder.inCreationOrder },
            ),
            ({ id }) => id,
          ),
          [question, followUp],
        )
      }).pipe(Effect.provide(RepositoriesTest)),
    )

    it.effect("bounded by two ids reads the chat's messages from the first to the second", () =>
      Effect.gen(function* () {
        const messages = yield* MessageRepository
        yield* seed
        const asked = yield* Effect.forEach(['One', 'Two', 'Three', 'Four'], (text) =>
          askFailed(chatId, text).pipe(Effect.tap(() => TestClock.adjust('1 second'))),
        )

        const middle = yield* messages.selectMany(
          {
            chatId,
            id: { from: Arr.getUnsafe(asked, 1).id, to: Arr.getUnsafe(asked, 2).id },
            userId,
          },
          { orderBy: EntityOrder.inCreationOrder },
        )

        assert.deepStrictEqual(middle, asked.slice(1, 3))
      }).pipe(Effect.provide(RepositoriesTest)),
    )

    it.effect(
      "reads a user's message with the newest Run that answers it, a reply with the Run that wrote it",
      () =>
        Effect.gen(function* () {
          const messages = yield* MessageRepository
          const runs = yield* RunRepository
          yield* seed
          const question = yield* askFailed(chatId, 'Hi')
          yield* TestClock.adjust('1 second')
          const retry = yield* runs.insert(RunFactory.queue(question))
          const started = RunFactory.start(retry)
          yield* runs.update(started, { id: retry.id, status: [retry.status] })
          const reply = yield* messages.insert({
            author: 'assistant',
            chatId,
            text: 'Hello',
            userId,
          })
          const completed = RunFactory.complete(started, { assistantMessageId: reply.id, usage })
          yield* runs.update(completed, { id: started.id, status: [started.status] })

          assert.deepStrictEqual(
            yield* messages.selectMany(
              { chatId, userId },
              { orderBy: EntityOrder.inCreationOrder },
            ),
            [
              new UserMessage({ ...question, run: completed }),
              new AssistantMessage({ ...reply, run: completed }),
            ],
          )
        }).pipe(Effect.provide(RepositoriesTest)),
    )
  })

  describe('getOne', () => {
    it.effect(
      "reads the message by its id in its chat for its user, and fails MessageNotFoundError by its id for another chat's or another user's",
      () =>
        Effect.gen(function* () {
          const messages = yield* MessageRepository
          yield* seed
          const question = yield* askFailed(chatId, 'Hi')

          const owned = yield* messages.getOne({ chatId, id: question.id, userId })
          const elsewhere = yield* messages
            .getOne({ chatId: otherChatId, id: question.id, userId })
            .pipe(Effect.flip)
          const foreign = yield* messages
            .getOne({ chatId, id: question.id, userId: strangerId })
            .pipe(Effect.flip)

          assert.deepStrictEqual(owned, question)
          for (const error of [elsewhere, foreign]) {
            assertSchemaEquals(
              MessageNotFoundError,
              error,
              new MessageNotFoundError({ id: question.id }),
            )
          }
        }).pipe(Effect.provide(RepositoriesTest)),
    )

    it.effect(
      "narrowed to a user's, reads a user's message with its newest Run, and fails MessageNotFoundError by its id for a reply",
      () =>
        Effect.gen(function* () {
          const messages = yield* MessageRepository
          const runs = yield* RunRepository
          yield* seed
          const question = yield* askFailed(chatId, 'Hi')
          yield* TestClock.adjust('1 second')
          const retry = yield* runs.insert(RunFactory.queue(question))
          const started = RunFactory.start(retry)
          yield* runs.update(started, { id: retry.id, status: [retry.status] })
          const reply = yield* messages.insert({
            author: 'assistant',
            chatId,
            text: 'Hello',
            userId,
          })
          const completed = RunFactory.complete(started, { assistantMessageId: reply.id, usage })
          yield* runs.update(completed, { id: started.id, status: [started.status] })

          const asked = yield* messages.getOne({ author: 'user', chatId, id: question.id, userId })
          const replied = yield* messages
            .getOne({ author: 'user', chatId, id: reply.id, userId })
            .pipe(Effect.flip)

          assert.instanceOf(asked, UserMessage)
          assert.deepStrictEqual(asked, new UserMessage({ ...question, run: completed }))
          assertSchemaEquals(
            MessageNotFoundError,
            replied,
            new MessageNotFoundError({ id: reply.id }),
          )
        }).pipe(Effect.provide(RepositoriesTest)),
    )
  })
})
