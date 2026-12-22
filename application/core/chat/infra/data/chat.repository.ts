import type { RequireAtLeastOne } from 'type-fest'

import { Array as Arr, Context, Effect, Layer, Option, Struct, type Types } from 'effect'

import { chats, DatabaseClient, EntityOrder, Where } from '@app-template/kernel/data'
import { DbFilter, DbQuery } from '@app-template/packages/db'
import { SchemaRowCodec } from '@app-template/packages/schema'

import { Chat, ChatNotFoundError } from '#chat/domain/chat/chat.model'

/** A read of many names the user whose chats it reads. */
export type ChatWhere = Types.Simplify<Pick<Chat, 'userId'>>

/** A chat by its id, of its user, narrowed by the rest. */
export type ChatKeyWhere = Types.Simplify<
  Partial<Pick<Chat, 'title'>> & Pick<Chat, 'id' | 'userId'>
>

/** What an update writes: the fields of a chat it changes, never its id, which the where names. */
export type ChatSet = RequireAtLeastOne<Pick<Chat, 'context' | 'title'>>

/** What `ChatRepository` builds its statements from. */
export class ChatStatement {
  /** The columns an update may write. */
  static readonly setColumns = ['title', 'context', 'updatedAt'] as const satisfies ReadonlyArray<
    keyof typeof chats.$inferInsert
  >

  /**
   * The columns the update of `set` on the chat `where` names writes: its fields and `updatedAt`
   * moved to now, never its id; `updatedAt` as the model holds it.
   */
  static readonly update: (
    set: ChatSet,
    where: Pick<Chat, 'id'>,
  ) => Effect.Effect<{
    readonly set: Partial<
      Pick<typeof chats.$inferInsert, (typeof ChatStatement.setColumns)[number]>
    >
    readonly updatedAt: Chat['updatedAt']
  }> = Effect.fnUntraced(function* (set, where) {
    const made = yield* SchemaRowCodec.makeUpdate(Chat)({ ...set, id: where.id })
    return { set: Struct.pick(made.row, ChatStatement.setColumns), updatedAt: made.set.updatedAt }
  })
}

/** Every read nests the chat's newest Run. */
const withNewestRun = { run: { orderBy: EntityOrder.newestFirst } } as const

export class ChatRepository extends Context.Service<
  ChatRepository,
  {
    /** Stores a new untitled chat of `chat`'s user, its id and times minted here, and returns it. */
    readonly insert: (chat: Pick<Chat, 'userId'>) => Effect.Effect<Chat>
    /**
     * Writes `set` on the chat `where` names, `updatedAt` moved to now, and returns that time;
     * dies when it writes nothing.
     */
    readonly update: (set: ChatSet, where: ChatKeyWhere) => Effect.Effect<Pick<Chat, 'updatedAt'>>
    /** The chat `where` names, with its newest Run. */
    readonly getOne: (where: ChatKeyWhere) => Effect.Effect<Chat, ChatNotFoundError>
    /** The chats `where` finds, the newest created first, then the greater id. */
    readonly selectMany: (where: ChatWhere) => Effect.Effect<ReadonlyArray<Chat>>
    /**
     * Removes the chat `where` names with its messages and Runs, in one statement; dies when it
     * removes nothing.
     */
    readonly delete: (where: ChatKeyWhere) => Effect.Effect<void>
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
      insert: Effect.fn('ChatRepository.insert')(function* (chat) {
        const { row, set } = yield* SchemaRowCodec.makeInsert(Chat)(chat)

        yield* DbQuery.orDie(db.insert(chats).values(row))
        return new Chat(set)
      }),
      selectMany: Effect.fn('ChatRepository.selectMany')(
        (where) =>
          db.query.chats.findMany({
            orderBy: EntityOrder.newestFirst,
            where: Where.encode(where),
            with: withNewestRun,
          }),
        DbQuery.orDie,
        Effect.flatMap((rows) => SchemaRowCodec.decodeUnknownMany(Chat)(rows)),
      ),
      update: Effect.fn('ChatRepository.update')(function* (set, where) {
        const statement = yield* ChatStatement.update(set, where)

        yield* db
          .update(chats)
          .set(statement.set)
          .where(DbFilter.encode(chats, Where.encode(where)))
          .returning({ id: chats.id })
          .pipe(
            Effect.filterOrFail((rows) => Arr.isReadonlyArrayNonEmpty(rows)),
            DbQuery.orDie,
          )
        return { updatedAt: statement.updatedAt }
      }),
    }
  }),
}) {
  static readonly layer = Layer.effect(this, this.make)
}
