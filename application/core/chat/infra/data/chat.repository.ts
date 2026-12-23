import type { RequireAtLeastOne } from 'type-fest'

import { Array as Arr, Context, Effect, Layer, Option, Struct, type Types } from 'effect'

import {
  chats,
  DatabaseClient,
  EntityOrder,
  type SelectOptionsOf,
  Where,
} from '@app-template/kernel/data'
import { DbFilter, DbQuery } from '@app-template/packages/db'
import { SchemaRowCodec } from '@app-template/packages/schema'

import { Chat, ChatNotFoundError } from '#chat/domain/chat/chat.model'

/** What a new chat is made of: its insert variant's fields but those minted here. */
export type ChatFields = Types.Simplify<
  Omit<(typeof Chat)['insert']['~type.make.in'], 'createdAt' | 'id' | 'updatedAt'>
>

/** A read of many names the user whose chats it reads. */
export type ChatsWhere = Types.Simplify<Pick<Chat, 'userId'>>

/** A chat by its id, of its user, narrowed by the rest. */
export type ChatWhere = Types.Simplify<Partial<Pick<Chat, 'title'>> & Pick<Chat, 'id' | 'userId'>>

/** What an update writes: the fields of a chat it changes, never its id, which the where names. */
export type ChatSet = RequireAtLeastOne<Pick<Chat, 'context' | 'title'>>

/** Every read nests the chat's newest Run. */
const withNewestRun = { run: { orderBy: EntityOrder.newestFirst } } as const

export class ChatRepository extends Context.Service<
  ChatRepository,
  {
    /** Stores the chat `fields` make, its id and times minted here, and returns it. */
    readonly insert: (fields: ChatFields) => Effect.Effect<Chat>
    /**
     * Writes `set` on the chat `where` names, `updatedAt` moved to now, and returns that time;
     * dies when it writes nothing.
     */
    readonly update: (set: ChatSet, where: ChatWhere) => Effect.Effect<Pick<Chat, 'updatedAt'>>
    /** The chat `where` names, with its newest Run. */
    readonly getOne: (where: ChatWhere) => Effect.Effect<Chat, ChatNotFoundError>
    /** The chats `where` finds, in the order `options` names; with none, in no stated order. */
    readonly selectMany: (
      where: ChatsWhere,
      options?: SelectOptionsOf<'chats'>,
    ) => Effect.Effect<ReadonlyArray<Chat>>
    /**
     * Removes the chat `where` names with its messages and Runs, in one statement; dies when it
     * removes nothing.
     */
    readonly delete: (where: ChatWhere) => Effect.Effect<void>
  }
>()('@app-template/application/core/chat/infra/data/ChatRepository', {
  make: Effect.gen(function* () {
    const db = yield* DatabaseClient
    return {
      delete: Effect.fn('ChatRepository.delete')(
        (where) =>
          db
            .delete(chats)
            .where(DbFilter.encode(chats, Where.encode(where)))
            .returning({ id: chats.id }),
        Effect.filterOrFail((rows) => Arr.isReadonlyArrayNonEmpty(rows)),
        Effect.asVoid,
        DbQuery.orDie,
      ),
      getOne: Effect.fn('ChatRepository.getOne')(function* (where) {
        const row = yield* DbQuery.orDie(
          db.query.chats.findFirst({ where: Where.encode(where), with: withNewestRun }),
        )
        const found = yield* SchemaRowCodec.decodeUnknownOne(Chat)(Option.fromUndefinedOr(row))
        return yield* Effect.fromOption(found, () => new ChatNotFoundError({ id: where.id }))
      }),
      insert: Effect.fn('ChatRepository.insert')(function* (fields) {
        const { row, set } = yield* SchemaRowCodec.makeInsert(Chat)(fields)

        yield* DbQuery.orDie(db.insert(chats).values(row))
        return new Chat(set)
      }),
      selectMany: Effect.fn('ChatRepository.selectMany')(
        (where, options) =>
          db.query.chats.findMany({ ...options, where: Where.encode(where), with: withNewestRun }),
        DbQuery.orDie,
        Effect.flatMap((rows) => SchemaRowCodec.decodeUnknownMany(Chat)(rows)),
      ),
      update: Effect.fn('ChatRepository.update')(function* (set, where) {
        const made = yield* SchemaRowCodec.makeUpdate(Chat)({ ...set, id: where.id })

        yield* db
          .update(chats)
          .set(Struct.omit(made.row, ['id']))
          .where(DbFilter.encode(chats, Where.encode(where)))
          .returning({ id: chats.id })
          .pipe(
            Effect.filterOrFail((rows) => Arr.isReadonlyArrayNonEmpty(rows)),
            DbQuery.orDie,
          )
        return { updatedAt: made.set.updatedAt }
      }),
    }
  }),
}) {
  static readonly layer = Layer.effect(this, this.make)
}
