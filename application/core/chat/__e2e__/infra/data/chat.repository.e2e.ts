import { assert, describe, it } from '@effect/vitest'
import { Array as Arr, Cause, DateTime, Effect, Exit, Layer, Option, Order, Schema } from 'effect'
import { TestClock } from 'effect/testing'

import { UserId } from '@app-template/application/user/domain'
import { DatabaseClient, EntityOrder, users } from '@app-template/kernel/data'
import { DatabaseClientTest } from '@app-template/kernel/data/testing/e2e'
import { assertSchemaEquals, epoch, isUuidV7 } from '@app-template/packages/testing'

import { Chat, ChatNotFoundError, ChatTitle } from '#chat/domain/chat/chat.model'
import { ChatId } from '#chat/domain/chat/chat.util'
import { Message, MessageNotFoundError, UserMessage } from '#chat/domain/message/message.model'
import { MessageId } from '#chat/domain/message/message.util'
import { RunFactory } from '#chat/domain/run/run-factory'
import { RunNotFoundError } from '#chat/domain/run/run.model'
import { ChatRepository } from '#chat/infra/data/chat.repository'
import { MessageRepository } from '#chat/infra/data/message.repository'
import { RunRepository } from '#chat/infra/data/run.repository'

const RepositoriesTest = Layer.mergeAll(
  ChatRepository.layer,
  MessageRepository.layer,
  RunRepository.layer,
).pipe(Layer.provideMerge(DatabaseClientTest))

const userCreatedAt = DateTime.toDateUtc(DateTime.makeUnsafe(0))

const ada = UserId.make('0192d4e0-7b3a-7c00-8000-000000000010')
const bob = UserId.make('0192d4e0-7b3a-7c00-8000-000000000011')

const trip = ChatTitle.make('Trip')

/** The users a case's chats belong to. */
const seedUsers = Effect.fnUntraced(function* (...ids: ReadonlyArray<UserId>) {
  const db = yield* DatabaseClient
  yield* db.insert(users).values(Arr.map(ids, (id) => ({ createdAt: userCreatedAt, id })))
})

/** The chat `chat` names, read back under its user. */
const keyOf = (chat: Chat) => ({ id: chat.id, userId: chat.userId })

describe('ChatRepository', () => {
  describe('insert', () => {
    it.effect(
      'mints the id and the times, stores the chat untitled with no context, and returns the chat getOne reads',
      () =>
        Effect.gen(function* () {
          const chats = yield* ChatRepository
          yield* seedUsers(ada)

          const inserted = yield* chats.insert({ userId: ada })

          assert.isTrue(isUuidV7(inserted.id))
          assert.deepStrictEqual(
            inserted,
            new Chat({ createdAt: epoch, id: inserted.id, updatedAt: epoch, userId: ada }),
          )
          assertSchemaEquals(Chat, yield* chats.getOne(keyOf(inserted)), inserted)
        }).pipe(Effect.provide(RepositoriesTest)),
    )

    it.effect('stores the title its fields hold, and a chat whose fields hold none untitled', () =>
      Effect.gen(function* () {
        const chats = yield* ChatRepository
        yield* seedUsers(ada)

        const titled = yield* chats.insert({ title: Option.some(trip), userId: ada })
        const untitled = yield* chats.insert({ userId: ada })

        assert.deepStrictEqual(titled.title, Option.some(trip))
        assertSchemaEquals(Chat, yield* chats.getOne(keyOf(titled)), titled)
        assert.deepStrictEqual((yield* chats.getOne(keyOf(untitled))).title, Option.none())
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
          const stored = yield* chats.insert({ userId: ada })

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
        const stored = yield* chats.insert({ userId: ada })
        yield* chats.update({ title: Option.some(trip) }, keyOf(stored))

        const error = yield* chats
          .getOne({ ...keyOf(stored), title: Option.none() })
          .pipe(Effect.flip)

        assertSchemaEquals(ChatNotFoundError, error, new ChatNotFoundError({ id: stored.id }))
      }).pipe(Effect.provide(RepositoriesTest)),
    )

    it.effect('reads a chat with its newest Run', () =>
      Effect.gen(function* () {
        const chats = yield* ChatRepository
        const messages = yield* MessageRepository
        const runs = yield* RunRepository
        yield* seedUsers(ada)
        const asked = yield* chats.insert({ userId: ada })
        const first = yield* messages.insert({
          author: 'user',
          chatId: asked.id,
          text: 'Hi',
          userId: ada,
        })
        const older = yield* runs.insert(RunFactory.queue(first))
        yield* runs.update(RunFactory.fail(older, Cause.fail('529 overloaded')), {
          id: older.id,
          status: [older.status],
        })
        yield* TestClock.adjust('1 second')
        const newer = yield* runs.insert(RunFactory.queue(first))

        assertSchemaEquals(
          Chat,
          yield* chats.getOne(keyOf(asked)),
          new Chat({ ...asked, run: Option.some(newer) }),
        )
      }).pipe(Effect.provide(RepositoriesTest)),
    )
  })

  describe('selectMany', () => {
    it.effect(
      "reads the user's chats, the newest created first, a chat with no Run among them",
      () =>
        Effect.gen(function* () {
          const chats = yield* ChatRepository
          yield* seedUsers(ada, bob)
          const older = yield* chats.insert({ userId: ada })
          yield* TestClock.adjust('1 second')
          const newer = yield* chats.insert({ userId: ada })
          yield* chats.insert({ userId: bob })
          yield* TestClock.adjust('1 second')
          yield* chats.update({ title: Option.some(trip) }, keyOf(older))

          assert.deepStrictEqual(
            yield* chats.selectMany({ userId: ada }, { orderBy: EntityOrder.newestFirst }),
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
        const both = [yield* chats.insert({ userId: ada }), yield* chats.insert({ userId: ada })]

        assert.deepStrictEqual(
          yield* chats.selectMany({ userId: ada }, { orderBy: EntityOrder.newestFirst }),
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
        const kept = yield* chats.insert({ userId: ada })
        const deleted = yield* chats.insert({ userId: ada })
        const keptQuestion = yield* messages.insert({
          author: 'user',
          chatId: kept.id,
          text: 'Hi',
          userId: ada,
        })
        const deletedQuestion = yield* messages.insert({
          author: 'user',
          chatId: deleted.id,
          text: 'Hi',
          userId: ada,
        })
        // A user message is read with its Run, so each question has one.
        const keptRun = yield* runs.insert(RunFactory.queue(keptQuestion))
        const deletedRun = yield* runs.insert(RunFactory.queue(deletedQuestion))

        yield* chats.delete(keyOf(deleted))

        const chat = yield* chats.getOne(keyOf(deleted)).pipe(Effect.flip)
        const message = yield* messages
          .getOne({ chatId: deleted.id, id: deletedQuestion.id, userId: ada })
          .pipe(Effect.flip)
        const run = yield* runs
          .getOne({ chatId: deleted.id, id: deletedRun.id, userId: ada })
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
          new RunNotFoundError({ where: { id: deletedRun.id } }),
        )
        assertSchemaEquals(
          Chat,
          yield* chats.getOne(keyOf(kept)),
          new Chat({ ...kept, run: Option.some(keptRun) }),
        )
        assertSchemaEquals(
          Schema.Array(Message),
          yield* messages.selectMany({ chatId: kept.id, userId: ada }),
          [new UserMessage({ ...keptQuestion, run: keptRun })],
        )
      }).pipe(Effect.provide(RepositoriesTest)),
    )

    it.effect("of an unknown chat or of another user's dies and removes nothing", () =>
      Effect.gen(function* () {
        const chats = yield* ChatRepository
        yield* seedUsers(ada, bob)
        const stored = yield* chats.insert({ userId: ada })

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
      'writes only the columns it sets, never the id, keeping a title written since the read, and returns the time it wrote',
      () =>
        Effect.gen(function* () {
          const chats = yield* ChatRepository
          yield* seedUsers(ada)
          const stored = yield* chats.insert({ userId: ada })
          yield* chats.update({ title: Option.some(trip) }, keyOf(stored))
          yield* TestClock.adjust('1 second')
          const context = {
            compacted: 'They spoke of a photo.',
            headMessageId: MessageId.make('0192d4e0-7b3a-7c00-8000-00000000003a'),
          }

          const written = yield* chats.update({ context: Option.some(context) }, keyOf(stored))

          assert.deepStrictEqual(written, { updatedAt: DateTime.makeUnsafe(1000) })
          assertSchemaEquals(
            Chat,
            yield* chats.getOne(keyOf(stored)),
            new Chat({
              ...stored,
              context: Option.some(context),
              title: Option.some(trip),
              updatedAt: DateTime.makeUnsafe(1000),
            }),
          )
        }).pipe(Effect.provide(RepositoriesTest)),
    )

    it.effect('where the chat is untitled dies on a titled one, writing nothing', () =>
      Effect.gen(function* () {
        const chats = yield* ChatRepository
        yield* seedUsers(ada)
        const stored = yield* chats.insert({ userId: ada })
        yield* chats.update({ title: Option.some(trip) }, keyOf(stored))
        const titled = yield* chats.getOne(keyOf(stored))

        const exit = yield* chats
          .update(
            { title: Option.some(ChatTitle.make('Lisbon')) },
            { ...keyOf(stored), title: Option.none() },
          )
          .pipe(Effect.exit)

        assert.isTrue(Exit.hasDies(exit))
        assertSchemaEquals(Chat, yield* chats.getOne(keyOf(stored)), titled)
      }).pipe(Effect.provide(RepositoriesTest)),
    )

    it.effect("of an unknown chat or of another user's dies rather than create one", () =>
      Effect.gen(function* () {
        const chats = yield* ChatRepository
        yield* seedUsers(ada, bob)
        const stored = yield* chats.insert({ userId: ada })
        const unknownId = ChatId.make('0192d4e0-7b3a-7c00-8000-000000000036')

        const unknown = yield* chats
          .update({ title: Option.some(trip) }, { id: unknownId, userId: ada })
          .pipe(Effect.exit)
        const foreign = yield* chats
          .update({ title: Option.some(trip) }, { id: stored.id, userId: bob })
          .pipe(Effect.exit)

        assert.isTrue(Exit.hasDies(unknown) && Exit.hasDies(foreign))
        assert.deepStrictEqual(yield* chats.selectMany({ userId: ada }), [stored])
      }).pipe(Effect.provide(RepositoriesTest)),
    )
  })
})
