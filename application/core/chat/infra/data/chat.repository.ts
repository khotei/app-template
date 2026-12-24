import { Array as Arr, Context, Effect, Layer, Struct, type Types } from 'effect'

import {
  chats,
  DatabaseClient,
  EntityOrder,
  type SelectOptionsOf,
  Where,
} from '@app-template/kernel/data'
import { DbFilter, DbQuery } from '@app-template/packages/db'
import { type InsertOf, SchemaRowCodec } from '@app-template/packages/schema'

import { Chat, ChatNotFoundError } from '#chat/domain/chat/chat.model'

/** A chat an insert stores: a chat less its newest Run, which no write of a chat holds. */
export type ChatInsert = InsertOf<typeof Chat>

/** A read of many names the user whose chats it reads. */
export type ChatsWhere = Types.Simplify<Pick<Chat, 'userId'>>

/** What a chat's row must still hold for an update to write it, beside the chat's own id and user. */
export type ChatUpdateWhere = Types.Simplify<Pick<Chat, 'title'>>

/** What finds one chat's row, which every chat holds. */
export type ChatKey = Types.Simplify<Pick<Chat, 'id' | 'userId'>>

/** A chat by its id, of its user, narrowed by the rest. */
export type ChatWhere = Types.Simplify<ChatKey & Partial<Pick<Chat, 'title'>>>

/** Every read nests the chat's newest Run. */
const withNewestRun = { run: { orderBy: EntityOrder.newestFirst } } as const

const pickKey = (chat: ChatKey): ChatKey => Struct.pick(chat, ['id', 'userId'])

export class ChatRepository extends Context.Service<
  ChatRepository,
  {
    /** Stores the chat, or each of a list in one statement, and returns what it was handed. */
    readonly insert: {
      <C extends ChatInsert>(chat: C): Effect.Effect<C>
      <C extends ChatInsert>(chats: ReadonlyArray<C>): Effect.Effect<ReadonlyArray<C>>
    }
    /**
     * Writes the chat whole on its own row, found by its id and user, while the row holds what
     * `where` states, if it states anything; returns it with `updatedAt` moved to now. With no such
     * row, one deleted or changed meanwhile, it writes nothing and fails `ChatNotFoundError`. A
     * title or context another writer changed since the chat was read is overwritten, so its caller
     * reads it right before.
     *
     * A list is one statement a chat, in its order, `where` holding for each; it fails at the first
     * that writes nothing, and only its caller's transaction takes back those before it.
     */
    readonly update: {
      (chat: Chat, where?: ChatUpdateWhere): Effect.Effect<Chat, ChatNotFoundError>
      (
        chats: ReadonlyArray<Chat>,
        where?: ChatUpdateWhere,
      ): Effect.Effect<ReadonlyArray<Chat>, ChatNotFoundError>
    }
    /** The chat `where` names, with its newest Run. */
    readonly getOne: (where: ChatWhere) => Effect.Effect<Chat, ChatNotFoundError>
    /** The chats `where` finds, in the order `options` names; with none, in no stated order. */
    readonly select: (
      where: ChatsWhere,
      options?: SelectOptionsOf<'chats'>,
    ) => Effect.Effect<ReadonlyArray<Chat>>
    /**
     * Removes the chat, found by its id and user, with its messages and Runs, in one statement; dies
     * when it removes nothing.
     */
    readonly delete: (chat: ChatKey) => Effect.Effect<void>
  }
>()('@app-template/application/core/chat/infra/data/ChatRepository', {
  make: Effect.gen(function* () {
    const db = yield* DatabaseClient

    const read = (
      where: ChatWhere | ChatsWhere,
      options?: Partial<SelectOptionsOf<'chats'>> & { readonly limit?: number },
    ) =>
      db.query.chats.findMany({ ...options, where: Where.encode(where), with: withNewestRun }).pipe(
        DbQuery.orDie,
        Effect.flatMap((rows) => SchemaRowCodec.decodeUnknownMany(Chat)(rows)),
      )

    const updateOne = Effect.fnUntraced(function* (chat: Chat, where?: ChatUpdateWhere) {
      const { row, set } = yield* SchemaRowCodec.makeUpdate(Chat)(chat)

      const written = yield* DbQuery.orDie(
        db
          .update(chats)
          .set(Struct.omit(row, ['id']))
          .where(DbFilter.encode(chats, Where.encode({ ...where, ...pickKey(chat) })))
          .returning({ id: chats.id }),
      )
      if (Arr.isReadonlyArrayEmpty(written)) return yield* new ChatNotFoundError({ id: chat.id })

      return new Chat({ ...chat, updatedAt: set.updatedAt })
    })

    const updateGiven = Effect.fn('ChatRepository.update')(function* (
      given: Chat | ReadonlyArray<Chat>,
      where?: ChatUpdateWhere,
    ) {
      if ('id' in given) return yield* updateOne(given, where)
      return yield* Effect.forEach(given, (chat) => updateOne(chat, where))
    })

    function update(chat: Chat, where?: ChatUpdateWhere): Effect.Effect<Chat, ChatNotFoundError>
    function update(
      chats: ReadonlyArray<Chat>,
      where?: ChatUpdateWhere,
    ): Effect.Effect<ReadonlyArray<Chat>, ChatNotFoundError>
    function update(
      given: Chat | ReadonlyArray<Chat>,
      where?: ChatUpdateWhere,
    ): Effect.Effect<Chat | ReadonlyArray<Chat>, ChatNotFoundError> {
      return updateGiven(given, where)
    }

    return {
      delete: Effect.fn('ChatRepository.delete')(
        (chat) =>
          db
            .delete(chats)
            .where(DbFilter.encode(chats, Where.encode(pickKey(chat))))
            .returning({ id: chats.id }),
        Effect.filterOrFail((rows) => Arr.isReadonlyArrayNonEmpty(rows)),
        Effect.asVoid,
        DbQuery.orDie,
      ),
      getOne: Effect.fn('ChatRepository.getOne')(function* (where) {
        const found = yield* read(where, { limit: 1 })
        return yield* Effect.fromOption(
          Arr.head(found),
          () => new ChatNotFoundError({ id: where.id }),
        )
      }),
      insert: Effect.fn('ChatRepository.insert')(function* <
        G extends ChatInsert | ReadonlyArray<ChatInsert>,
      >(given: G): Effect.fn.Return<G> {
        const rows = yield* Effect.forEach(Arr.ensure(given), (chat) =>
          SchemaRowCodec.encodeInsert(Chat)(chat),
        )

        if (Arr.isReadonlyArrayNonEmpty(rows)) {
          yield* DbQuery.orDie(db.insert(chats).values(rows))
        }
        return given
      }),
      select: Effect.fn('ChatRepository.select')((where, options) => read(where, options)),
      update,
    }
  }),
}) {
  static readonly layer = Layer.effect(this, this.make)
}
