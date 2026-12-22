import { assert, describe, it } from '@effect/vitest'
import { DateTime, Effect, Exit, Layer, Option, Schema, Struct } from 'effect'

import type { RunColumns } from '@app-template/kernel/data'
import { DatabaseClient, users } from '@app-template/kernel/data'
import { DatabaseClientTest } from '@app-template/kernel/data/testing/e2e'
import { assertSchemaEquals } from '@app-template/packages/testing'

import { ChatEntity, ChatRepository } from '#chat/infra/data/chat.repository'
import { MessageEntity, MessageRepository } from '#chat/infra/data/message.repository'
import { RunRepository } from '#chat/infra/data/run.repository'

const RepositoriesTest = Layer.mergeAll(
  ChatRepository.layer,
  MessageRepository.layer,
  RunRepository.layer,
).pipe(Layer.provideMerge(DatabaseClientTest))

const createdAt = DateTime.toDateUtc(DateTime.makeUnsafe('2026-10-18T00:00:00.123Z'))

const userCreatedAt = DateTime.toDateUtc(DateTime.makeUnsafe(0))

const at = (seconds: number) =>
  DateTime.toDateUtc(DateTime.makeUnsafe(createdAt.getTime() + seconds * 1000))

const chat = (id: string, userId: string): ChatEntity => ({
  context: null,
  createdAt,
  id,
  run: null,
  title: null,
  updatedAt: createdAt,
  userId,
})

const question = (id: string, asked: ChatEntity): MessageEntity => ({
  author: 'user',
  chatId: asked.id,
  createdAt,
  id,
  run: null,
  text: 'Hi',
  userId: asked.userId,
})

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
    failure: status === 'failed' ? { cause: '529 overloaded' } : null,
    status,
    updatedAt: at(seconds),
    usage: null,
    userMessageId: answered.id,
  }) satisfies RunColumns

const SelectedChat = Schema.Option(ChatEntity)

const Messages = Schema.Array(MessageEntity)

describe('ChatRepository', () => {
  it.effect('selects an inserted chat back, untitled and titled', () =>
    Effect.gen(function* () {
      const db = yield* DatabaseClient
      const chats = yield* ChatRepository
      const ada = '0192d4e0-7b3a-7c00-8000-000000000010'
      const untitled = chat('0192d4e0-7b3a-7c00-8000-000000000030', ada)
      const titled: ChatEntity = {
        ...chat('0192d4e0-7b3a-7c00-8000-000000000031', ada),
        title: 'Trip',
        updatedAt: DateTime.toDateUtc(DateTime.makeUnsafe('2026-10-18T00:00:01.456Z')),
      }
      yield* db.insert(users).values({ createdAt: userCreatedAt, id: ada })

      yield* chats.insert(untitled)
      yield* chats.insert(titled)

      assertSchemaEquals(
        SelectedChat,
        yield* chats.selectOne({ id: untitled.id, userId: untitled.userId }),
        Option.some(untitled),
      )
      assertSchemaEquals(
        SelectedChat,
        yield* chats.selectOne({ id: titled.id, userId: titled.userId }),
        Option.some(titled),
      )
    }).pipe(Effect.provide(RepositoriesTest)),
  )

  it.effect("selectOne finds the owner's chat; a stranger's read is none", () =>
    Effect.gen(function* () {
      const db = yield* DatabaseClient
      const chats = yield* ChatRepository
      const ada = '0192d4e0-7b3a-7c00-8000-000000000010'
      const bob = '0192d4e0-7b3a-7c00-8000-000000000011'
      const stored = chat('0192d4e0-7b3a-7c00-8000-00000000003d', ada)
      yield* db.insert(users).values([
        { createdAt: userCreatedAt, id: ada },
        { createdAt: userCreatedAt, id: bob },
      ])
      yield* chats.insert(stored)

      const owned = yield* chats.selectOne({ id: stored.id, userId: ada })
      const foreign = yield* chats.selectOne({ id: stored.id, userId: bob })

      assertSchemaEquals(SelectedChat, owned, Option.some(stored))
      assert.deepStrictEqual(foreign, Option.none())
    }).pipe(Effect.provide(RepositoriesTest)),
  )

  it.effect('selectOne where the title is null reads a titled chat as none', () =>
    Effect.gen(function* () {
      const db = yield* DatabaseClient
      const chats = yield* ChatRepository
      const hal = '0192d4e0-7b3a-7c00-8000-000000000018'
      const titled: ChatEntity = {
        ...chat('0192d4e0-7b3a-7c00-8000-00000000003b', hal),
        title: 'Trip',
      }
      yield* db.insert(users).values({ createdAt: userCreatedAt, id: hal })
      yield* chats.insert(titled)

      assert.deepStrictEqual(
        yield* chats.selectOne({ id: titled.id, title: { isNull: true }, userId: titled.userId }),
        Option.none(),
      )
    }).pipe(Effect.provide(RepositoriesTest)),
  )

  it.effect("selectMany selects the user's chats, the newest created first", () =>
    Effect.gen(function* () {
      const db = yield* DatabaseClient
      const chats = yield* ChatRepository
      const ada = '0192d4e0-7b3a-7c00-8000-000000000010'
      const bob = '0192d4e0-7b3a-7c00-8000-000000000011'
      const renamed: ChatEntity = {
        ...chat('0192d4e0-7b3a-7c00-8000-000000000031', ada),
        updatedAt: at(3),
      }
      const newer: ChatEntity = {
        ...chat('0192d4e0-7b3a-7c00-8000-000000000030', ada),
        createdAt: at(1),
        updatedAt: at(1),
      }
      yield* db.insert(users).values([
        { createdAt: userCreatedAt, id: ada },
        { createdAt: userCreatedAt, id: bob },
      ])
      yield* Effect.forEach(
        [renamed, newer, chat('0192d4e0-7b3a-7c00-8000-000000000032', bob)],
        (inserted) => chats.insert(inserted),
        { discard: true },
      )

      assertSchemaEquals(Schema.Array(ChatEntity), yield* chats.selectMany({ userId: ada }), [
        newer,
        renamed,
      ])
    }).pipe(Effect.provide(RepositoriesTest)),
  )

  it.effect('selectMany orders chats created in one instant by id, the greater first', () =>
    Effect.gen(function* () {
      const db = yield* DatabaseClient
      const chats = yield* ChatRepository
      const ada = '0192d4e0-7b3a-7c00-8000-000000000010'
      const lesser = chat('0192d4e0-7b3a-7c00-8000-000000000030', ada)
      const greater = chat('0192d4e0-7b3a-7c00-8000-000000000031', ada)
      yield* db.insert(users).values({ createdAt: userCreatedAt, id: ada })
      yield* Effect.forEach([lesser, greater], (chat) => chats.insert(chat), { discard: true })

      assertSchemaEquals(Schema.Array(ChatEntity), yield* chats.selectMany({ userId: ada }), [
        greater,
        lesser,
      ])
    }).pipe(Effect.provide(RepositoriesTest)),
  )

  it.effect('selects a chat with its newest Run, flat', () =>
    Effect.gen(function* () {
      const db = yield* DatabaseClient
      const chats = yield* ChatRepository
      const messages = yield* MessageRepository
      const runs = yield* RunRepository
      const ada = '0192d4e0-7b3a-7c00-8000-000000000010'
      const asked = chat('0192d4e0-7b3a-7c00-8000-000000000030', ada)
      const first = question('0192d4e0-7b3a-7c00-8000-000000000050', asked)
      const older = run('0192d4e0-7b3a-7c00-8000-000000000060', first, { status: 'failed' })
      const newer = run('0192d4e0-7b3a-7c00-8000-000000000061', first, { seconds: 1 })
      yield* db.insert(users).values({ createdAt: userCreatedAt, id: ada })
      yield* chats.insert(asked)
      yield* messages.insert(first)
      yield* Effect.forEach([newer, older], (run) => runs.insert(run), { discard: true })

      assertSchemaEquals(
        SelectedChat,
        yield* chats.selectOne({ id: asked.id, userId: asked.userId }),
        Option.some({ ...asked, run: newer }),
      )
    }).pipe(Effect.provide(RepositoriesTest)),
  )

  it.effect("delete removes the chat with its messages and keeps the user's other chats", () =>
    Effect.gen(function* () {
      const db = yield* DatabaseClient
      const chats = yield* ChatRepository
      const messages = yield* MessageRepository
      const runs = yield* RunRepository
      const cy = '0192d4e0-7b3a-7c00-8000-000000000012'
      const kept = chat('0192d4e0-7b3a-7c00-8000-000000000033', cy)
      const deleted = chat('0192d4e0-7b3a-7c00-8000-000000000034', cy)
      const keptQuestion = question('0192d4e0-7b3a-7c00-8000-000000000050', kept)
      const deletedQuestion = question('0192d4e0-7b3a-7c00-8000-000000000051', deleted)
      const deletedRun = run('0192d4e0-7b3a-7c00-8000-000000000060', deletedQuestion)
      yield* db.insert(users).values({ createdAt: userCreatedAt, id: cy })
      yield* Effect.forEach([kept, deleted], (chat) => chats.insert(chat), { discard: true })
      yield* Effect.forEach(
        [keptQuestion, deletedQuestion],
        (each) => messages.insert(Struct.omit(each, ['run'])),
        { discard: true },
      )
      yield* runs.insert(deletedRun)

      yield* chats.delete({ id: deleted.id, userId: cy })

      assert.deepStrictEqual(
        yield* chats.selectOne({ id: deleted.id, userId: deleted.userId }),
        Option.none(),
      )
      assert.deepStrictEqual(
        yield* messages.selectOne({
          chatId: deleted.id,
          id: deletedQuestion.id,
          userId: cy,
        }),
        Option.none(),
      )
      assert.deepStrictEqual(
        yield* runs.selectOne({ id: deletedRun.id, userId: cy }),
        Option.none(),
      )
      assertSchemaEquals(
        SelectedChat,
        yield* chats.selectOne({ id: kept.id, userId: kept.userId }),
        Option.some(kept),
      )
      assertSchemaEquals(Messages, yield* messages.selectMany({ chatId: kept.id, userId: cy }), [
        keptQuestion,
      ])
    }).pipe(Effect.provide(RepositoriesTest)),
  )

  it.effect("delete of an unknown chat or of another user's dies and removes nothing", () =>
    Effect.gen(function* () {
      const db = yield* DatabaseClient
      const chats = yield* ChatRepository
      const dan = '0192d4e0-7b3a-7c00-8000-000000000015'
      const stranger = '0192d4e0-7b3a-7c00-8000-000000000016'
      const stored = chat('0192d4e0-7b3a-7c00-8000-00000000003e', dan)
      yield* db.insert(users).values([
        { createdAt: userCreatedAt, id: dan },
        { createdAt: userCreatedAt, id: stranger },
      ])
      yield* chats.insert(stored)

      const unknown = yield* chats
        .delete({ id: '0192d4e0-7b3a-7c00-8000-00000000003d', userId: dan })
        .pipe(Effect.exit)
      const foreign = yield* chats.delete({ id: stored.id, userId: stranger }).pipe(Effect.exit)

      assert.isTrue(Exit.hasDies(unknown) && Exit.hasDies(foreign))
      assertSchemaEquals(
        SelectedChat,
        yield* chats.selectOne({ id: stored.id, userId: stored.userId }),
        Option.some(stored),
      )
    }).pipe(Effect.provide(RepositoriesTest)),
  )

  it.effect('update writes only the fields it sets, keeping a title written since the read', () =>
    Effect.gen(function* () {
      const db = yield* DatabaseClient
      const chats = yield* ChatRepository
      const fay = '0192d4e0-7b3a-7c00-8000-000000000015'
      const stored = chat('0192d4e0-7b3a-7c00-8000-000000000038', fay)
      const touchedAt = DateTime.toDateUtc(DateTime.makeUnsafe('2026-10-18T00:00:05.789Z'))
      yield* db.insert(users).values({ createdAt: userCreatedAt, id: fay })
      yield* chats.insert(stored)
      yield* chats.update({ title: 'Trip' }, { id: stored.id, userId: stored.userId })

      yield* chats.update({ updatedAt: touchedAt }, { id: stored.id, userId: stored.userId })

      assertSchemaEquals(
        SelectedChat,
        yield* chats.selectOne({ id: stored.id, userId: stored.userId }),
        Option.some({ ...stored, title: 'Trip', updatedAt: touchedAt }),
      )
    }).pipe(Effect.provide(RepositoriesTest)),
  )

  it.effect('update writes a context and selectOne reads it back, the title kept', () =>
    Effect.gen(function* () {
      const db = yield* DatabaseClient
      const chats = yield* ChatRepository
      const gus = '0192d4e0-7b3a-7c00-8000-000000000016'
      const stored = chat('0192d4e0-7b3a-7c00-8000-000000000039', gus)
      const context = {
        compacted: 'They spoke of a photo.',
        headMessageId: '0192d4e0-7b3a-7c00-8000-00000000003a',
      }
      yield* db.insert(users).values({ createdAt: userCreatedAt, id: gus })
      yield* chats.insert(stored)
      yield* chats.update({ title: 'Trip' }, { id: stored.id, userId: stored.userId })

      yield* chats.update({ context }, { id: stored.id, userId: stored.userId })

      assertSchemaEquals(
        SelectedChat,
        yield* chats.selectOne({ id: stored.id, userId: stored.userId }),
        Option.some({ ...stored, context, title: 'Trip' }),
      )
    }).pipe(Effect.provide(RepositoriesTest)),
  )

  it.effect('update where the chat is untitled dies on a titled one, writing nothing', () =>
    Effect.gen(function* () {
      const db = yield* DatabaseClient
      const chats = yield* ChatRepository
      const gus = '0192d4e0-7b3a-7c00-8000-000000000016'
      const titled: ChatEntity = {
        ...chat('0192d4e0-7b3a-7c00-8000-000000000039', gus),
        title: 'Trip',
      }
      yield* db.insert(users).values({ createdAt: userCreatedAt, id: gus })
      yield* chats.insert(titled)

      const exit = yield* chats
        .update(
          { title: 'Lisbon' },
          { id: titled.id, title: { isNull: true }, userId: titled.userId },
        )
        .pipe(Effect.exit)

      assert.isTrue(Exit.hasDies(exit))
      assertSchemaEquals(
        SelectedChat,
        yield* chats.selectOne({ id: titled.id, userId: titled.userId }),
        Option.some(titled),
      )
    }).pipe(Effect.provide(RepositoriesTest)),
  )

  it.effect('update given a whole chat writes only the fields a set may change', () =>
    Effect.gen(function* () {
      const db = yield* DatabaseClient
      const chats = yield* ChatRepository
      const hal = '0192d4e0-7b3a-7c00-8000-000000000017'
      const stored = chat('0192d4e0-7b3a-7c00-8000-00000000003a', hal)
      const later = DateTime.toDateUtc(DateTime.makeUnsafe('2026-10-18T00:00:09.000Z'))
      const whole: ChatEntity = { ...stored, createdAt: later, title: 'Trip', updatedAt: later }
      yield* db.insert(users).values({ createdAt: userCreatedAt, id: hal })
      yield* chats.insert(stored)

      yield* chats.update(whole, { id: stored.id, userId: stored.userId })

      assertSchemaEquals(
        SelectedChat,
        yield* chats.selectOne({ id: stored.id, userId: stored.userId }),
        Option.some({ ...stored, title: 'Trip', updatedAt: later }),
      )
    }).pipe(Effect.provide(RepositoriesTest)),
  )

  it.effect('update renames an existing chat and dies rather than create one', () =>
    Effect.gen(function* () {
      const db = yield* DatabaseClient
      const chats = yield* ChatRepository
      const dee = '0192d4e0-7b3a-7c00-8000-000000000013'
      const existing = chat('0192d4e0-7b3a-7c00-8000-000000000035', dee)
      const unknown = chat('0192d4e0-7b3a-7c00-8000-000000000036', dee)
      yield* db.insert(users).values({ createdAt: userCreatedAt, id: dee })
      yield* chats.insert(existing)

      yield* chats.update({ title: 'Trip' }, { id: existing.id, userId: existing.userId })
      const exit = yield* chats
        .update({ title: 'Trip' }, { id: unknown.id, userId: unknown.userId })
        .pipe(Effect.exit)

      assert.isTrue(Exit.hasDies(exit))
      assertSchemaEquals(
        SelectedChat,
        yield* chats.selectOne({ id: existing.id, userId: existing.userId }),
        Option.some({ ...existing, title: 'Trip' }),
      )
      assert.deepStrictEqual(
        yield* chats.selectOne({ id: unknown.id, userId: unknown.userId }),
        Option.none(),
      )
    }).pipe(Effect.provide(RepositoriesTest)),
  )
})
