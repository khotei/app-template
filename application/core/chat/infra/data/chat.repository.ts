import type { TableFilter } from 'drizzle-orm'
import type { RequireAtLeastOne } from 'type-fest'

import { Array as Arr, Context, Effect, Layer, Option, Schema, Struct, type Types } from 'effect'

import {
  ChatColumns,
  chats,
  DatabaseClient,
  EntityOrder,
  type FilterOf,
  RunColumns,
} from '@app-template/kernel/data'
import { DbFilter, DbQuery, type Keyed } from '@app-template/packages/db'

/** A chat with its newest Run, flat, none before its first ask: every read nests it. */
export const ChatEntity = Schema.Struct({
  ...ChatColumns.fields,
  run: Schema.NullOr(RunColumns),
})
export type ChatEntity = typeof ChatEntity.Type

/** A read names the user whose chats it reads, narrowed by the rest. */
export type ChatEntitySelectWhere = Keyed<FilterOf<'chats'>, ChatColumns, 'userId'>

/** A write names its chat and the chat's user, narrowed by the rest. */
export type ChatEntityWhere = Keyed<
  Keyed<TableFilter<typeof chats>, ChatColumns, 'id'>,
  ChatColumns,
  'userId'
>

/** The columns an update may write. */
const setColumns = ['title', 'context', 'updatedAt'] as const satisfies ReadonlyArray<
  keyof ChatColumns
>

/** What an update is handed: the columns it writes, and the row's key it leaves as it is. */
export type ChatEntitySet = Types.Simplify<
  Partial<Pick<ChatColumns, 'id'>> &
    RequireAtLeastOne<Pick<ChatColumns, (typeof setColumns)[number]>>
>

/** Every read nests the chat's newest Run. */
const withNewestRun = { run: { orderBy: EntityOrder.newestFirst } } as const

export class ChatRepository extends Context.Service<
  ChatRepository,
  {
    readonly insert: (chat: ChatColumns) => Effect.Effect<void>
    /** Writes the fields of `set` a chat may change on the chat `where` finds; dies when it writes nothing. */
    readonly update: (set: ChatEntitySet, where: ChatEntityWhere) => Effect.Effect<void>
    readonly selectOne: (where: ChatEntitySelectWhere) => Effect.Effect<Option.Option<ChatEntity>>
    /** Rows where `where` holds, the newest created first, then the greater id. */
    readonly selectMany: (where: ChatEntitySelectWhere) => Effect.Effect<ReadonlyArray<ChatEntity>>
    /**
     * Removes the chat `where` finds with its messages and Runs, in one statement; dies when it
     * removes nothing.
     */
    readonly delete: (where: ChatEntityWhere) => Effect.Effect<void>
  }
>()('@app-template/application/core/chat/infra/data/ChatRepository', {
  make: Effect.gen(function* () {
    const db = yield* DatabaseClient
    return {
      delete: Effect.fn('ChatRepository.delete')(
        (where) =>
          db.delete(chats).where(DbFilter.encode(chats, where)).returning({ id: chats.id }),
        Effect.filterOrFail((rows) => Arr.isReadonlyArrayNonEmpty(rows)),
        Effect.asVoid,
        DbQuery.orDie,
      ),
      insert: Effect.fn('ChatRepository.insert')(
        (chat) => db.insert(chats).values(chat),
        DbQuery.orDie,
      ),
      selectMany: Effect.fn('ChatRepository.selectMany')(
        (where) =>
          db.query.chats.findMany({
            orderBy: EntityOrder.newestFirst,
            where,
            with: withNewestRun,
          }),
        DbQuery.orDie,
      ),
      selectOne: Effect.fn('ChatRepository.selectOne')(
        (where) => db.query.chats.findFirst({ where, with: withNewestRun }),
        Effect.map((row) => Option.fromUndefinedOr(row)),
        DbQuery.orDie,
      ),
      update: Effect.fn('ChatRepository.update')(
        (set, where) =>
          db
            .update(chats)
            .set(Struct.pick(set, setColumns))
            .where(DbFilter.encode(chats, where))
            .returning({ id: chats.id }),
        Effect.filterOrFail((rows) => Arr.isReadonlyArrayNonEmpty(rows)),
        Effect.asVoid,
        DbQuery.orDie,
      ),
    }
  }),
}) {
  static readonly layer = Layer.effect(this, this.make)
}
