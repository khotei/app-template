import { assert, describe, it } from '@effect/vitest'
import { Array as Arr, Cause, DateTime, Effect, Exit, Layer, Option, Order, Schema } from 'effect'
import { TestClock } from 'effect/testing'

import { UserId } from '@app-template/application/user/domain'
import { DatabaseClient, EntityOrder, users } from '@app-template/kernel/data'
import { DatabaseClientTest } from '@app-template/kernel/data/testing/e2e'
import { DbTransaction } from '@app-template/packages/db'
import { SchemaModel } from '@app-template/packages/schema'
import { assertSchemaEquals, epoch, isUuidV7 } from '@app-template/packages/testing'

import { Chat, ChatNotFoundError, ChatTitle } from '#chat/domain/chat/chat.model'
import { ChatId } from '#chat/domain/chat/chat.util'
import { MessageFactory } from '#chat/domain/message/message-factory'
import { Message, MessageNotFoundError, UserMessage } from '#chat/domain/message/message.model'
import { RunFactory } from '#chat/domain/run/run-factory'
import { QueuedRun, Run, RunNotFoundError } from '#chat/domain/run/run.model'
import { ChatRepository } from '#chat/infra/data/chat.repository'
import { MessageRepository } from '#chat/infra/data/message.repository'
import { RunRepository } from '#chat/infra/data/run.repository'

const RepositoriesTest = Layer.mergeAll(
  ChatRepository.layer,
  MessageRepository.layer,
  RunRepository.layer,
  DbTransaction.layer,
).pipe(Layer.provideMerge(DatabaseClientTest))

const userCreatedAt = DateTime.toDateUtc(DateTime.makeUnsafe(0))

const ada = UserId.make('0192d4e0-7b3a-7c00-8000-000000000010')
const bob = UserId.make('0192d4e0-7b3a-7c00-8000-000000000011')

const trip = ChatTitle.make('Trip')
const lisbon = ChatTitle.make('Lisbon')

/** The users a case's chats belong to. */
const seedUsers = Effect.fnUntraced(function* (...ids: ReadonlyArray<UserId>) {
  const db = yield* DatabaseClient
  yield* db.insert(users).values(Arr.map(ids, (id) => ({ createdAt: userCreatedAt, id })))
})

/** A new untitled chat of `userId`, not stored. */
const createChat = (userId: UserId) =>
  SchemaModel.generateMinted(Chat).pipe(Effect.map((minted) => new Chat({ ...minted, userId })))

const storeChat = Effect.fnUntraced(function* (userId: UserId) {
  const chats = yield* ChatRepository
  return yield* chats.insert(yield* createChat(userId))
})

/** The user's "Hi" in `chat` with its queued Run, both stored. */
const storeAsked = Effect.fnUntraced(function* (chat: Chat) {
  const messages = yield* MessageRepository
  const runs = yield* RunRepository
  const minted = yield* Effect.all({
    message: SchemaModel.generateMinted(UserMessage),
    run: SchemaModel.generateMinted(QueuedRun),
  })
  const asked = yield* messages.insert(
    MessageFactory.createUserMessage(chat, { minted, text: 'Hi' }),
  )
  yield* runs.insert(asked.run)
  return asked
})

/** `chat` with `title` on it, as a rename prepares it. */
const titled = (chat: Chat, title: ChatTitle) => new Chat({ ...chat, title: Option.some(title) })

/** The chat `chat` names, read back under its user. */
const keyOf = (chat: Chat) => ({ id: chat.id, userId: chat.userId })

describe('ChatRepository', () => {
  describe('insert', () => {
    it.effect(
      'stores the chat it is handed, untitled with no context, and returns it as getOne reads it',
      () =>
        Effect.gen(function* () {
          const chats = yield* ChatRepository
          yield* seedUsers(ada)

          const made = yield* createChat(ada)

          const inserted = yield* chats.insert(made)

          assert.isTrue(isUuidV7(made.id))
          assert.deepStrictEqual(
            made,
            new Chat({ createdAt: epoch, id: made.id, updatedAt: epoch, userId: ada }),
          )
          assert.strictEqual(inserted, made)
          assertSchemaEquals(Chat, yield* chats.getOne(keyOf(made)), made)
        }).pipe(Effect.provide(RepositoriesTest)),
    )

    it.effect(
      'stores each chat of a list, a title it holds included, and none of an empty one',
      () =>
        Effect.gen(function* () {
          const chats = yield* ChatRepository
          yield* seedUsers(ada)
          const named = titled(yield* createChat(ada), trip)
          const untitled = yield* createChat(ada)

          const inserted = yield* chats.insert([named, untitled])
          yield* chats.insert([])

          assert.deepStrictEqual(inserted, [named, untitled])
          assertSchemaEquals(Chat, yield* chats.getOne(keyOf(named)), named)
          assertSchemaEquals(Chat, yield* chats.getOne(keyOf(untitled)), untitled)
          assert.lengthOf(yield* chats.select({ userId: ada }), 2)
        }).pipe(Effect.provide(RepositoriesTest)),
    )
  })

  describe('getOne', () => {
    it.effect(
      "reads the owner's chat, and fails ChatNotFoundError by its id for a stranger's",
      () =>
        Effect.gen(function* () {
          const chats = yield* ChatRepository
          yield* seedUsers(ada, bob)
          const stored = yield* storeChat(ada)

          const owned = yield* chats.getOne(keyOf(stored))
          const foreign = yield* chats.getOne({ id: stored.id, userId: bob }).pipe(Effect.flip)

          assertSchemaEquals(Chat, owned, stored)
          assertSchemaEquals(ChatNotFoundError, foreign, new ChatNotFoundError({ id: stored.id }))
        }).pipe(Effect.provide(RepositoriesTest)),
    )

    it.effect('where the chat is untitled fails ChatNotFoundError on a titled one', () =>
      Effect.gen(function* () {
        const chats = yield* ChatRepository
        yield* seedUsers(ada)
        const stored = yield* storeChat(ada)
        yield* chats.update(titled(stored, trip))

        const error = yield* chats
          .getOne({ ...keyOf(stored), title: Option.none() })
          .pipe(Effect.flip)

        assertSchemaEquals(ChatNotFoundError, error, new ChatNotFoundError({ id: stored.id }))
      }).pipe(Effect.provide(RepositoriesTest)),
    )

    it.effect('reads a chat with its newest Run', () =>
      Effect.gen(function* () {
        const chats = yield* ChatRepository
        const runs = yield* RunRepository
        yield* seedUsers(ada)
        const asked = yield* storeChat(ada)
        const first = yield* storeAsked(asked)
        const failed = RunFactory.moveToFailed(first.run, Cause.fail('529 overloaded'))
        yield* runs.update(failed)
        yield* TestClock.adjust('1 second')
        const newer = yield* runs.insert(
          RunFactory.createRetryRun(failed, yield* SchemaModel.generateMinted(QueuedRun)),
        )

        assertSchemaEquals(
          Chat,
          yield* chats.getOne(keyOf(asked)),
          new Chat({ ...asked, run: Option.some(newer) }),
        )
      }).pipe(Effect.provide(RepositoriesTest)),
    )
  })

  describe('select', () => {
    it.effect(
      "reads the user's chats, the newest created first, a chat with no Run among them",
      () =>
        Effect.gen(function* () {
          const chats = yield* ChatRepository
          yield* seedUsers(ada, bob)
          const older = yield* storeChat(ada)
          yield* TestClock.adjust('1 second')
          const newer = yield* storeChat(ada)
          yield* storeChat(bob)
          yield* TestClock.adjust('1 second')
          yield* chats.update(titled(older, trip))

          assert.deepStrictEqual(
            yield* chats.select({ userId: ada }, { orderBy: EntityOrder.newestFirst }),
            [
              newer,
              new Chat({
                ...older,
                title: Option.some(trip),
                updatedAt: DateTime.makeUnsafe(2000),
              }),
            ],
          )
        }).pipe(Effect.provide(RepositoriesTest)),
    )

    it.effect('orders chats created in one instant by id, the greater first', () =>
      Effect.gen(function* () {
        const chats = yield* ChatRepository
        yield* seedUsers(ada)
        const both = [yield* storeChat(ada), yield* storeChat(ada)]

        assert.deepStrictEqual(
          yield* chats.select({ userId: ada }, { orderBy: EntityOrder.newestFirst }),
          Arr.sort(
            both,
            Order.mapInput(Order.flip(Order.String), (chat: Chat) => chat.id),
          ),
        )
      }).pipe(Effect.provide(RepositoriesTest)),
    )
  })

  describe('delete', () => {
    it.effect("removes the chat with its messages and Runs, keeping the user's other chats", () =>
      Effect.gen(function* () {
        const chats = yield* ChatRepository
        const messages = yield* MessageRepository
        const runs = yield* RunRepository
        yield* seedUsers(ada)
        const kept = yield* storeChat(ada)
        const deleted = yield* storeChat(ada)
        const keptQuestion = yield* storeAsked(kept)
        const deletedQuestion = yield* storeAsked(deleted)

        // Named by its id and user alone: a title the row does not hold keeps no row from it.
        yield* chats.delete(titled(deleted, trip))

        const chat = yield* chats.getOne(keyOf(deleted)).pipe(Effect.flip)
        const message = yield* messages
          .getOne({ chatId: deleted.id, id: deletedQuestion.id, userId: ada })
          .pipe(Effect.flip)
        const run = yield* runs
          .getOne({ chatId: deleted.id, id: deletedQuestion.run.id, userId: ada })
          .pipe(Effect.flip)
        assertSchemaEquals(ChatNotFoundError, chat, new ChatNotFoundError({ id: deleted.id }))
        assertSchemaEquals(
          MessageNotFoundError,
          message,
          new MessageNotFoundError({ id: deletedQuestion.id }),
        )
        assertSchemaEquals(
          RunNotFoundError,
          run,
          new RunNotFoundError({ where: { id: deletedQuestion.run.id } }),
        )
        assertSchemaEquals(
          Chat,
          yield* chats.getOne(keyOf(kept)),
          new Chat({ ...kept, run: Option.some(keptQuestion.run) }),
        )
        assertSchemaEquals(
          Schema.Array(Message),
          yield* messages.select({ chatId: kept.id, userId: ada }),
          [new UserMessage(keptQuestion)],
        )
      }).pipe(Effect.provide(RepositoriesTest)),
    )

    it.effect("of an unknown chat or of another user's dies and removes nothing", () =>
      Effect.gen(function* () {
        const chats = yield* ChatRepository
        yield* seedUsers(ada, bob)
        const stored = yield* storeChat(ada)

        const unknown = yield* chats
          .delete({ id: ChatId.make('0192d4e0-7b3a-7c00-8000-00000000003d'), userId: ada })
          .pipe(Effect.exit)
        const foreign = yield* chats.delete({ id: stored.id, userId: bob }).pipe(Effect.exit)

        assert.isTrue(Exit.hasDies(unknown) && Exit.hasDies(foreign))
        assertSchemaEquals(Chat, yield* chats.getOne(keyOf(stored)), stored)
      }).pipe(Effect.provide(RepositoriesTest)),
    )
  })

  describe('update', () => {
    it.effect(
      'writes the chat whole, over a title a rival wrote since it was read, and returns it with the time it wrote and the Run it was handed',
      () =>
        Effect.gen(function* () {
          const chats = yield* ChatRepository
          yield* seedUsers(ada)
          const stored = yield* storeChat(ada)
          const asked = yield* storeAsked(stored)
          const read = yield* chats.getOne(keyOf(stored))
          yield* chats.update(titled(stored, trip))
          yield* TestClock.adjust('1 second')
          const cut = new Chat({
            ...read,
            context: Option.some({ compacted: 'They spoke of a photo.', headMessageId: asked.id }),
          })

          const written = yield* chats.update(cut)

          assert.deepStrictEqual(
            written,
            new Chat({ ...cut, updatedAt: DateTime.makeUnsafe(1000) }),
          )
          assertSchemaEquals(Schema.Option(Run), written.run, Option.some(asked.run))
          assertSchemaEquals(Chat, yield* chats.getOne(keyOf(stored)), written)
        }).pipe(Effect.provide(RepositoriesTest)),
    )

    it.effect(
      'where the chat is untitled fails ChatNotFoundError on a titled one, writing nothing',
      () =>
        Effect.gen(function* () {
          const chats = yield* ChatRepository
          yield* seedUsers(ada)
          const stored = yield* storeChat(ada)
          const named = yield* chats.update(titled(stored, trip))

          const error = yield* chats
            .update(titled(stored, lisbon), { title: Option.none() })
            .pipe(Effect.flip)

          assertSchemaEquals(ChatNotFoundError, error, new ChatNotFoundError({ id: stored.id }))
          assertSchemaEquals(Chat, yield* chats.getOne(keyOf(stored)), named)
        }).pipe(Effect.provide(RepositoriesTest)),
    )

    it.effect('of a list writes each chat, in the order given, and nothing of an empty one', () =>
      Effect.gen(function* () {
        const chats = yield* ChatRepository
        yield* seedUsers(ada)
        const first = yield* storeChat(ada)
        const second = yield* storeChat(ada)

        const written = yield* chats.update([titled(second, lisbon), titled(first, trip)])
        const none = yield* chats.update([])

        assert.deepStrictEqual(written, [titled(second, lisbon), titled(first, trip)])
        assert.deepStrictEqual(none, [])
        assertSchemaEquals(Chat, yield* chats.getOne(keyOf(first)), titled(first, trip))
        assertSchemaEquals(Chat, yield* chats.getOne(keyOf(second)), titled(second, lisbon))
      }).pipe(Effect.provide(RepositoriesTest)),
    )

    it.effect(
      'of a list holds its where for each chat: the first refused fails, those before it taken back by a transaction alone',
      () =>
        Effect.gen(function* () {
          const chats = yield* ChatRepository
          const transaction = yield* DbTransaction
          yield* seedUsers(ada)
          const first = yield* storeChat(ada)
          const named = yield* chats.insert(titled(yield* createChat(ada), trip))
          const update = chats.update([titled(first, lisbon), titled(named, lisbon)], {
            title: Option.none(),
          })

          const together = yield* transaction.run(update).pipe(Effect.flip)
          const takenBack = yield* chats.getOne(keyOf(first))
          const alone = yield* Effect.flip(update)

          for (const error of [together, alone]) {
            assertSchemaEquals(ChatNotFoundError, error, new ChatNotFoundError({ id: named.id }))
          }
          assertSchemaEquals(Chat, takenBack, first)
          assertSchemaEquals(Chat, yield* chats.getOne(keyOf(first)), titled(first, lisbon))
          assertSchemaEquals(Chat, yield* chats.getOne(keyOf(named)), named)
        }).pipe(Effect.provide(RepositoriesTest)),
    )

    it.effect("of an unknown chat or of another user's fails rather than create one", () =>
      Effect.gen(function* () {
        const chats = yield* ChatRepository
        yield* seedUsers(ada, bob)
        const stored = yield* storeChat(ada)

        const never = yield* createChat(ada)
        const unknown = yield* chats.update(titled(never, trip)).pipe(Effect.flip)
        const foreign = yield* chats
          .update(new Chat({ ...titled(stored, trip), userId: bob }))
          .pipe(Effect.flip)

        assertSchemaEquals(ChatNotFoundError, unknown, new ChatNotFoundError({ id: never.id }))
        assertSchemaEquals(ChatNotFoundError, foreign, new ChatNotFoundError({ id: stored.id }))
        assert.deepStrictEqual(yield* chats.select({ userId: ada }), [stored])
      }).pipe(Effect.provide(RepositoriesTest)),
    )
  })
})
