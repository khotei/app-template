import { assert, describe, it } from '@effect/vitest'
import { Array as Arr, Cause, DateTime, Effect, Exit, Layer, Option, Schema, Struct } from 'effect'

import { UserId } from '@app-template/application/user/domain'
import { DatabaseClient, EntityOrder, users } from '@app-template/kernel/data'
import { DatabaseClientTest } from '@app-template/kernel/data/testing/e2e'
import { assertSchemaEquals, epoch } from '@app-template/packages/testing'

import { ChatFactory } from '#chat/domain/chat/chat-factory'
import { Chat, ChatNotFoundError, ChatTitle } from '#chat/domain/chat/chat.model'
import { ChatId } from '#chat/domain/chat/chat.util'
import { MessageFactory } from '#chat/domain/message/message-factory'
import { Message, MessageNotFoundError, UserMessage } from '#chat/domain/message/message.model'
import { RunFactory } from '#chat/domain/run/run-factory'
import { Run, RunNotFoundError } from '#chat/domain/run/run.model'
import { RunId } from '#chat/domain/run/run.util'
import { ChatRepository, ChatsNotUpdatedError } from '#chat/infra/data/chat.repository'
import { MessageRepository } from '#chat/infra/data/message.repository'
import { RunRepository } from '#chat/infra/data/run.repository'

const RepositoriesTest = Layer.mergeAll(
  ChatRepository.layer,
  MessageRepository.layer,
  RunRepository.layer,
).pipe(Layer.provideMerge(DatabaseClientTest))

const userCreatedAt = DateTime.toDateUtc(epoch)

const ada = UserId.make('0192d4e0-7b3a-7c00-8000-000000000010')
const bob = UserId.make('0192d4e0-7b3a-7c00-8000-000000000011')

const trip = ChatTitle.make('Trip')
const lisbon = ChatTitle.make('Lisbon')

/** The users a case's chats belong to. */
const seedUsers = Effect.fnUntraced(function* (...ids: ReadonlyArray<UserId>) {
  const db = yield* DatabaseClient
  yield* db.insert(users).values(Arr.map(ids, (id) => ({ createdAt: userCreatedAt, id })))
})

/** A new untitled chat of `userId`, made at `createdAt`, not stored. */
const newChat = (userId: UserId, createdAt: DateTime.Utc = epoch) =>
  ChatFactory.buildChat({ createdAt, title: Option.none(), updatedAt: createdAt, userId })

const storeChat = Effect.fnUntraced(function* (userId: UserId, createdAt: DateTime.Utc = epoch) {
  const chats = yield* ChatRepository
  const chat = yield* newChat(userId, createdAt)
  return yield* chats.insert(chat)
})

/** The user's "Hi" in `chat` with its queued Run, both stored. */
const storeAsked = Effect.fnUntraced(function* (chat: Chat) {
  const messages = yield* MessageRepository
  const runs = yield* RunRepository
  const queued = yield* RunFactory.buildQueuedRun({ chatId: chat.id, userId: chat.userId })
  const message = yield* MessageFactory.buildUserMessage(queued, { text: 'Hi' })
  const asked = yield* messages.insert(message)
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
      'stores the chat it is handed, untitled and never compacted, and returns it as getOne reads it',
      () =>
        Effect.gen(function* () {
          const chats = yield* ChatRepository
          yield* seedUsers(ada)
          const made = yield* newChat(ada)

          const inserted = yield* chats.insert(made)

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
          const untitled = yield* newChat(ada)
          const created = yield* newChat(ada)
          const named = titled(created, trip)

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

    it.effect('reads a chat with its newest Run, by date and not by id', () =>
      Effect.gen(function* () {
        const chats = yield* ChatRepository
        const runs = yield* RunRepository
        yield* seedUsers(ada)
        const asked = yield* storeChat(ada)
        const first = yield* storeAsked(asked)
        const failed = RunFactory.moveToFailed(first.run, Cause.fail('529 overloaded'))
        yield* runs.update(failed)
        const retry = yield* RunFactory.buildQueuedRun({
          ...Struct.pick(failed, ['chatId', 'userId', 'userMessageId']),
          createdAt: DateTime.makeUnsafe(1000),
          // Below the first Run's, made at the `TestClock`'s 0, so only the date makes it newer.
          id: RunId.make('00000000-0000-7000-8000-000000000000'),
        })
        const newer = yield* runs.insert(retry)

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
      "reads the user's chats, the newest first by id whatever their times, a chat with no Run among them",
      () =>
        Effect.gen(function* () {
          const chats = yield* ChatRepository
          yield* seedUsers(ada, bob)
          const older = yield* storeChat(ada, DateTime.makeUnsafe(1000))
          const newer = yield* storeChat(ada)
          yield* storeChat(bob)
          yield* chats.update(titled(older, trip))

          assertSchemaEquals(
            Schema.Array(Chat),
            yield* chats.select({ userId: ada }, { orderBy: EntityOrder.latestById }),
            [newer, new Chat({ ...older, title: Option.some(trip), updatedAt: epoch })],
          )
        }).pipe(Effect.provide(RepositoriesTest)),
    )

    it.effect(
      'reads one chat by its id while it is untitled, none once it is titled or by a stranger',
      () =>
        Effect.gen(function* () {
          const chats = yield* ChatRepository
          yield* seedUsers(ada, bob)
          const stored = yield* storeChat(ada)
          yield* storeChat(ada)
          const untitled = { ...keyOf(stored), title: Option.none() }

          const before = yield* chats.select(untitled, { limit: 1 })
          const foreign = yield* chats.select({ ...untitled, userId: bob }, { limit: 1 })
          yield* chats.update(titled(stored, trip))
          const after = yield* chats.select(untitled, { limit: 1 })

          assertSchemaEquals(Schema.Array(Chat), before, [stored])
          assert.deepStrictEqual(foreign, [])
          assert.deepStrictEqual(after, [])
        }).pipe(Effect.provide(RepositoriesTest)),
    )

    it.effect(
      "reads at most the limit from an id on, its chat included, from another user's id the reader's own chats alone",
      () =>
        Effect.gen(function* () {
          const chats = yield* ChatRepository
          yield* seedUsers(ada, bob)
          const oldest = yield* storeChat(ada, DateTime.makeUnsafe(1000))
          const older = yield* storeChat(ada)
          const foreign = yield* storeChat(bob)
          const newer = yield* storeChat(ada)
          yield* storeChat(ada)
          const page = { limit: 2, orderBy: EntityOrder.latestById }

          const fromOwn = yield* chats.select({ id: { to: newer.id }, userId: ada }, page)
          const fromForeign = yield* chats.select({ id: { to: foreign.id }, userId: ada }, page)

          assertSchemaEquals(Schema.Array(Chat), fromOwn, [newer, older])
          assertSchemaEquals(Schema.Array(Chat), fromForeign, [older, oldest])
        }).pipe(Effect.provide(RepositoriesTest)),
    )

    it.effect("reads from a deleted chat's id on the older chats", () =>
      Effect.gen(function* () {
        const chats = yield* ChatRepository
        yield* seedUsers(ada)
        const oldest = yield* storeChat(ada)
        const older = yield* storeChat(ada)
        const deleted = yield* storeChat(ada)
        yield* storeChat(ada)
        yield* chats.delete(deleted)

        assertSchemaEquals(
          Schema.Array(Chat),
          yield* chats.select(
            { id: { to: deleted.id }, userId: ada },
            { orderBy: EntityOrder.latestById },
          ),
          [older, oldest],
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
          new RunNotFoundError({ id: deletedQuestion.run.id }),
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
      'writes the title and what is compacted, and returns the chat with the time it wrote and the Run it was handed',
      () =>
        Effect.gen(function* () {
          const chats = yield* ChatRepository
          yield* seedUsers(ada)
          const stored = yield* storeChat(ada, DateTime.makeUnsafe(-1000))
          const asked = yield* storeAsked(stored)
          const read = yield* chats.getOne(keyOf(stored))
          const compacted = new Chat({
            ...read,
            compacted: Option.some({ headMessageId: asked.id, text: 'They spoke of a photo.' }),
            title: Option.some(trip),
          })

          const written = yield* chats.update(compacted)

          assertSchemaEquals(Chat, written, new Chat({ ...compacted, updatedAt: epoch }))
          assertSchemaEquals(Schema.Option(Run), written.run, Option.some(asked.run))
          assertSchemaEquals(Chat, yield* chats.getOne(keyOf(stored)), written)
        }).pipe(Effect.provide(RepositoriesTest)),
    )

    it.effect('where the chat is untitled dies on a titled one, writing nothing', () =>
      Effect.gen(function* () {
        const chats = yield* ChatRepository
        yield* seedUsers(ada)
        const stored = yield* storeChat(ada)
        const named = yield* chats.update(titled(stored, trip))

        const defect = yield* chats
          .update(titled(stored, lisbon), { title: Option.none() })
          .pipe(Effect.catchDefect((defect) => Effect.succeed(defect)))

        assert.instanceOf(defect, ChatsNotUpdatedError)
        assert.deepStrictEqual(defect.missed, [{ id: stored.id, where: { title: Option.none() } }])
        assertSchemaEquals(Chat, yield* chats.getOne(keyOf(stored)), named)
      }).pipe(Effect.provide(RepositoriesTest)),
    )

    it.effect('of a list writes each and returns them in its order, nothing of an empty one', () =>
      Effect.gen(function* () {
        const chats = yield* ChatRepository
        yield* seedUsers(ada)
        const first = yield* storeChat(ada)
        const second = yield* storeChat(ada)

        const written = yield* chats.update([titled(second, lisbon), titled(first, trip)])
        const none = yield* chats.update([])

        assertSchemaEquals(Schema.Array(Chat), written, [
          titled(second, lisbon),
          titled(first, trip),
        ])
        assert.deepStrictEqual(none, [])
        assertSchemaEquals(Chat, yield* chats.getOne(keyOf(first)), titled(first, trip))
        assertSchemaEquals(Chat, yield* chats.getOne(keyOf(second)), titled(second, lisbon))
      }).pipe(Effect.provide(RepositoriesTest)),
    )

    it.effect('of a list whose chats each have a where writes each under its own', () =>
      Effect.gen(function* () {
        const chats = yield* ChatRepository
        yield* seedUsers(ada)
        const untitled = yield* storeChat(ada)
        const stored = yield* storeChat(ada)
        const named = yield* chats.update(titled(stored, trip))

        const written = yield* chats.update([
          { chat: titled(named, lisbon), where: { title: Option.some(trip) } },
          { chat: titled(untitled, trip), where: { title: Option.none() } },
        ])

        assertSchemaEquals(Schema.Array(Chat), written, [
          titled(named, lisbon),
          titled(untitled, trip),
        ])
        assertSchemaEquals(Chat, yield* chats.getOne(keyOf(named)), titled(named, lisbon))
        assertSchemaEquals(Chat, yield* chats.getOne(keyOf(untitled)), titled(untitled, trip))
      }).pipe(Effect.provide(RepositoriesTest)),
    )

    it.effect(
      'of a list writes the chats before and after one its own where refuses, then dies naming that one, with no title in the text',
      () =>
        Effect.gen(function* () {
          const chats = yield* ChatRepository
          yield* seedUsers(ada)
          const first = yield* storeChat(ada)
          const stored = yield* storeChat(ada)
          const named = yield* chats.update(titled(stored, trip))
          const last = yield* storeChat(ada)
          const untitled = { title: Option.none() }
          const wasLisbon = { title: Option.some(lisbon) }

          const defect = yield* chats
            .update([
              { chat: titled(first, lisbon), where: untitled },
              { chat: titled(named, lisbon), where: wasLisbon },
              { chat: titled(last, lisbon), where: untitled },
            ])
            .pipe(Effect.catchDefect((defect) => Effect.succeed(defect)))

          assert.instanceOf(defect, ChatsNotUpdatedError)
          assert.deepStrictEqual(defect.missed, [{ id: named.id, where: wasLisbon }])
          assert.strictEqual(
            defect.message,
            `no row updated of chat ${named.id} (while titled as read)`,
          )
          assertSchemaEquals(Chat, yield* chats.getOne(keyOf(first)), titled(first, lisbon))
          assertSchemaEquals(Chat, yield* chats.getOne(keyOf(named)), named)
          assertSchemaEquals(Chat, yield* chats.getOne(keyOf(last)), titled(last, lisbon))
        }).pipe(Effect.provide(RepositoriesTest)),
    )

    it.effect("of an unknown chat or of another user's dies rather than create one", () =>
      Effect.gen(function* () {
        const chats = yield* ChatRepository
        yield* seedUsers(ada, bob)
        const stored = yield* storeChat(ada)

        const never = yield* newChat(ada)
        const unknown = yield* chats
          .update(titled(never, trip))
          .pipe(Effect.catchDefect((defect) => Effect.succeed(defect)))
        const foreign = yield* chats
          .update(new Chat({ ...titled(stored, trip), userId: bob }))
          .pipe(Effect.catchDefect((defect) => Effect.succeed(defect)))

        assert.instanceOf(unknown, ChatsNotUpdatedError)
        assert.deepStrictEqual(unknown.missed, [{ id: never.id }])
        assert.instanceOf(foreign, ChatsNotUpdatedError)
        assert.deepStrictEqual(foreign.missed, [{ id: stored.id }])
        assertSchemaEquals(Schema.Array(Chat), yield* chats.select({ userId: ada }), [stored])
      }).pipe(Effect.provide(RepositoriesTest)),
    )
  })
})
