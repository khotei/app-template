import { assert, describe, it } from '@effect/vitest'
import { Array as Arr, Cause, DateTime, Effect, Layer } from 'effect'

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
import { SchemaModel } from '@app-template/packages/schema'
import { assertSchemaEquals, epoch } from '@app-template/packages/testing'

import { ChatId } from '#chat/domain/chat/chat.util'
import { MessageFactory } from '#chat/domain/message/message-factory'
import {
  AssistantMessage,
  MessageNotFoundError,
  UserMessage,
} from '#chat/domain/message/message.model'
import { MessageId } from '#chat/domain/message/message.util'
import { RunFactory } from '#chat/domain/run/run-factory'
import { type ActiveRun, type FailedRun, QueuedRun } from '#chat/domain/run/run.model'
import { RunId } from '#chat/domain/run/run.util'
import { MessageRepository } from '#chat/infra/data/message.repository'
import { RunRepository } from '#chat/infra/data/run.repository'

const RepositoriesTest = Layer.mergeAll(MessageRepository.layer, RunRepository.layer).pipe(
  Layer.provideMerge(DatabaseClientTest),
)

const parentCreatedAt = DateTime.toDateUtc(epoch)
/** A second past `epoch`: when a case's later row was made. */
const secondLater = DateTime.makeUnsafe(1000)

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

/** A user's message `text` in `inChat` and its queued Run, both made at `createdAt`, not stored. */
const createAsked = Effect.fnUntraced(function* (
  inChat: ChatId,
  text: string,
  createdAt: DateTime.Utc = epoch,
) {
  const minted = yield* Effect.all({
    message: SchemaModel.generateMinted(UserMessage),
    run: SchemaModel.generateMinted(QueuedRun),
  })
  return MessageFactory.createUserMessage(
    { id: inChat, userId },
    {
      minted: {
        message: { ...minted.message, createdAt },
        run: { ...minted.run, createdAt, updatedAt: createdAt },
      },
      text,
    },
  )
})

/** A user's message in `inChat` and its Run, failed so the chat takes another; read back with it. */
const askFailed = Effect.fnUntraced(function* (
  inChat: ChatId,
  text: string,
  createdAt: DateTime.Utc = epoch,
) {
  const messages = yield* MessageRepository
  const runs = yield* RunRepository
  const created = yield* createAsked(inChat, text, createdAt)
  const asked = yield* messages.insert(created)
  const failed = RunFactory.moveToFailed(asked.run, Cause.fail('529 overloaded'))
  yield* runs.insert(failed)
  return { ...asked, run: failed }
})

/** The assistant's "Hello" to `question`, by the Run its retry queued a second later, all stored. */
const storeReply = Effect.fnUntraced(function* (question: { readonly run: FailedRun }) {
  const messages = yield* MessageRepository
  const runs = yield* RunRepository
  const { id } = yield* SchemaModel.generateMinted(AssistantMessage)
  const minted = yield* SchemaModel.generateMinted(QueuedRun)
  const createdAt = secondLater
  const retry = RunFactory.createRetryRun(question.run, {
    ...minted,
    createdAt,
    updatedAt: createdAt,
  })
  const completed = RunFactory.moveToCompleted(RunFactory.moveToStarted(retry), {
    assistantMessageId: id,
    usage,
  })
  const reply = yield* messages.insert(
    MessageFactory.createAssistantMessage(completed, { createdAt, text: 'Hello' }),
  )
  yield* runs.insert(completed)
  return reply
})

describe('MessageRepository', () => {
  describe('insert', () => {
    it.effect('stores the message without the Run it holds, and returns what it was handed', () =>
      Effect.gen(function* () {
        const db = yield* DatabaseClient
        const messages = yield* MessageRepository
        yield* seed
        const asked = yield* createAsked(chatId, 'Hi')

        const inserted = yield* messages.insert(asked)

        assert.strictEqual(inserted, asked)
        assert.deepStrictEqual(yield* db.select().from(messageTable), [
          {
            author: 'user',
            chatId,
            createdAt: parentCreatedAt,
            id: asked.id,
            text: 'Hi',
            userId,
          },
        ])
        assert.deepStrictEqual(yield* db.select().from(runTable), [])
      }).pipe(Effect.provide(RepositoriesTest)),
    )

    it.effect("stores a list of both authors' messages, and none of an empty one", () =>
      Effect.gen(function* () {
        const messages = yield* MessageRepository
        const runs = yield* RunRepository
        yield* seed
        const asked = yield* createAsked(chatId, 'Hi')
        const { id } = yield* SchemaModel.generateMinted(AssistantMessage)
        const completed = RunFactory.moveToCompleted(RunFactory.moveToStarted(asked.run), {
          assistantMessageId: id,
          usage,
        })
        const reply = MessageFactory.createAssistantMessage(completed, {
          createdAt: secondLater,
          text: 'Hello',
        })

        const inserted = yield* messages.insert([asked, reply])
        yield* messages.insert([])
        yield* runs.insert(completed)

        assert.deepStrictEqual(inserted, [asked, reply])
        assert.deepStrictEqual(
          yield* messages.select({ chatId, userId }, { orderBy: EntityOrder.inCreationOrder }),
          [new UserMessage({ ...asked, run: completed }), reply],
        )
      }).pipe(Effect.provide(RepositoriesTest)),
    )
  })

  describe('select', () => {
    it.effect("reads the chat's messages in creation order, not id order", () =>
      Effect.gen(function* () {
        const db = yield* DatabaseClient
        const messages = yield* MessageRepository
        yield* seed
        const later = DateTime.toDateUtc(secondLater)
        const question = MessageId.make('0192d4e0-7b3a-7c00-8000-000000000052')
        const followUp = MessageId.make('0192d4e0-7b3a-7c00-8000-000000000051')
        /*
         * Seeded by row, the later first: `generateMinted` makes ids in creation order, which would
         * hide the order read, as would rows stored in it.
         */
        yield* db.insert(messageTable).values([
          { author: 'user', chatId, createdAt: later, id: followUp, text: 'And?', userId },
          { author: 'user', chatId, createdAt: parentCreatedAt, id: question, text: 'Hi', userId },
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
            yield* messages.select({ chatId, userId }, { orderBy: EntityOrder.inCreationOrder }),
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
        const asked = yield* Effect.forEach(['One', 'Two', 'Three', 'Four'], (text, index) =>
          askFailed(chatId, text, DateTime.makeUnsafe(index * 1000)),
        )

        const middle = yield* messages.select(
          {
            chatId,
            id: { from: Arr.getUnsafe(asked, 1).id, to: Arr.getUnsafe(asked, 2).id },
            userId,
          },
          { orderBy: EntityOrder.inCreationOrder },
        )

        assert.deepStrictEqual(
          middle,
          Arr.map(asked.slice(1, 3), (message) => new UserMessage(message)),
        )
      }).pipe(Effect.provide(RepositoriesTest)),
    )

    it.effect(
      "reads a user's message with the newest Run that answers it, a reply with the Run that wrote it",
      () =>
        Effect.gen(function* () {
          const messages = yield* MessageRepository
          yield* seed
          const question = yield* askFailed(chatId, 'Hi')
          const reply = yield* storeReply(question)

          assert.deepStrictEqual(
            yield* messages.select({ chatId, userId }, { orderBy: EntityOrder.inCreationOrder }),
            [new UserMessage({ ...question, run: reply.run }), reply],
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

          assert.deepStrictEqual(owned, new UserMessage(question))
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
          yield* seed
          const question = yield* askFailed(chatId, 'Hi')
          const reply = yield* storeReply(question)

          const asked = yield* messages.getOne({ author: 'user', chatId, id: question.id, userId })
          const replied = yield* messages
            .getOne({ author: 'user', chatId, id: reply.id, userId })
            .pipe(Effect.flip)

          assert.instanceOf(asked, UserMessage)
          assert.deepStrictEqual(asked, new UserMessage({ ...question, run: reply.run }))
          assertSchemaEquals(
            MessageNotFoundError,
            replied,
            new MessageNotFoundError({ id: reply.id }),
          )
        }).pipe(Effect.provide(RepositoriesTest)),
    )

    it.effect.each<{
      readonly activate: (queued: QueuedRun) => ActiveRun
      readonly failedAt: ReadonlyArray<number>
      readonly name: string
    }>([
      {
        activate: (queued) => queued,
        failedAt: [1000],
        name: 'a queued one, its refused ask dated by a clock ahead',
      },
      {
        activate: (queued) => queued,
        failedAt: [-1000, 1000],
        name: 'a queued one, a rival retry refused while it waited',
      },
      {
        activate: (queued) => RunFactory.moveToStarted(queued),
        failedAt: [1000],
        name: 'one a dead worker left started',
      },
    ])(
      "reads a user's message with its active Run, not with a failed one dated later: $name",
      ({ activate, failedAt }) =>
        Effect.gen(function* () {
          const messages = yield* MessageRepository
          const runs = yield* RunRepository
          yield* seed
          const created = yield* createAsked(chatId, 'Hi')
          const asked = yield* messages.insert(created)
          const failed = yield* Effect.forEach(failedAt, (at) =>
            SchemaModel.generateMinted(QueuedRun).pipe(
              Effect.map((minted) => {
                const createdAt = DateTime.makeUnsafe(at)
                const queued = RunFactory.createFirstRun(asked, { ...minted, createdAt })
                return RunFactory.moveToFailed(queued, Cause.fail('529 overloaded'))
              }),
            ),
          )
          const active = activate(asked.run)
          yield* runs.insert([active, ...failed])

          const read = yield* messages.getOne({ author: 'user', chatId, id: asked.id, userId })

          assert.deepStrictEqual(read, new UserMessage({ ...asked, run: active }))
        }).pipe(Effect.provide(RepositoriesTest)),
    )
  })
})
