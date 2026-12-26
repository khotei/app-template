import {
  Array as Arr,
  Context,
  Data,
  Effect,
  Layer,
  Option,
  Predicate,
  Struct,
  type Types,
  UndefinedOr,
} from 'effect'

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

/** One chat of a list an update writes, under what its own row must still hold. */
export interface ChatUpdate {
  readonly chat: Chat
  readonly where: ChatUpdateWhere
}

/** The chats an update wrote no row of: each gone, another user's, or not as its `where` states. */
export class ChatsNotUpdatedError extends Data.TaggedError('ChatsNotUpdatedError')<{
  readonly missed: ReadonlyArray<
    Types.Simplify<Pick<Chat, 'id'> & { readonly where?: ChatUpdateWhere }>
  >
}> {
  // A title is its user's own words, so the text says only whether the row was to hold one.
  override get message() {
    const chats = Arr.map(this.missed, ({ id, where }) =>
      UndefinedOr.match(where, {
        onDefined: ({ title }) =>
          `${id} (while ${Option.match(title, { onNone: () => 'untitled', onSome: () => 'titled as read' })})`,
        onUndefined: () => id,
      }),
    )
    return `no row updated of chat ${Arr.join(chats, ', ')}`
  }
}

/** What finds one chat's row, which every chat holds. */
export type ChatKey = Types.Simplify<Pick<Chat, 'id' | 'userId'>>

/** A chat by its id, of its user, narrowed by the rest. */
export type ChatWhere = Types.Simplify<ChatKey & Partial<Pick<Chat, 'title'>>>

/** Every read nests the chat's newest Run. */
const withNewestRun = { run: { orderBy: EntityOrder.latest } } as const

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
     * `where` states, if it states anything; returns it with `updatedAt` moved to now, and dies
     * of `ChatsNotUpdatedError` when it writes nothing. The last writer wins, so its caller reads
     * the chat right before.
     *
     * A list is one statement a chat, one after another, so of one chat given twice the later is
     * stored; each under `where` or, where the list pairs each chat with one, under its own. A miss
     * stops none after it; the update then dies once, naming each it missed: the others stay
     * written, unless the caller's transaction rolls them back. A statement the database refuses
     * ends the list there, by its own defect, with no miss named.
     */
    readonly update: {
      (chat: Chat, where?: ChatUpdateWhere): Effect.Effect<Chat>
      (updates: ReadonlyArray<ChatUpdate>): Effect.Effect<ReadonlyArray<Chat>>
      (chats: ReadonlyArray<Chat>, where?: ChatUpdateWhere): Effect.Effect<ReadonlyArray<Chat>>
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
      options?: Types.Simplify<Partial<SelectOptionsOf<'chats'>> & { readonly limit?: number }>,
    ) =>
      db.query.chats.findMany({ ...options, where: Where.encode(where), with: withNewestRun }).pipe(
        DbQuery.orDie,
        Effect.flatMap((rows) => SchemaRowCodec.decodeUnknownMany(Chat)(rows)),
      )

    const updateOne = Effect.fnUntraced(function* (chat: Chat, where: ChatUpdateWhere | undefined) {
      const { row, set } = yield* SchemaRowCodec.makeUpdate(Chat)(chat)

      yield* db
        .update(chats)
        .set(Struct.omit(row, ['id']))
        .where(DbFilter.encode(chats, Where.encode({ ...where, ...pickKey(chat) })))
        .returning({ id: chats.id })
        .pipe(
          DbQuery.orDie,
          Effect.filterOrFail(
            (rows) => Arr.isReadonlyArrayNonEmpty(rows),
            () => ({ id: chat.id, ...UndefinedOr.map(where, (stated) => ({ where: stated })) }),
          ),
        )
      return new Chat({ ...chat, updatedAt: set.updatedAt })
    })

    const updateGiven = Effect.fn('ChatRepository.update')(
      function* (
        given: Chat | ReadonlyArray<Chat | ChatUpdate>,
        where: ChatUpdateWhere | undefined,
      ) {
        if (Predicate.hasProperty(given, 'id')) return yield* updateOne(given, where)
        return yield* Effect.validate(
          given,
          (listed) => {
            if (Predicate.hasProperty(listed, 'chat')) return updateOne(listed.chat, listed.where)
            return updateOne(listed, where)
          },
          { concurrency: 1 },
        )
      },
      Effect.mapError((missed) => new ChatsNotUpdatedError({ missed: Arr.ensure(missed) })),
      Effect.orDie,
    )

    function update(chat: Chat, where?: ChatUpdateWhere): Effect.Effect<Chat>
    function update(updates: ReadonlyArray<ChatUpdate>): Effect.Effect<ReadonlyArray<Chat>>
    function update(
      chats: ReadonlyArray<Chat>,
      where?: ChatUpdateWhere,
    ): Effect.Effect<ReadonlyArray<Chat>>
    function update(
      given: Chat | ReadonlyArray<Chat | ChatUpdate>,
      where?: ChatUpdateWhere,
    ): Effect.Effect<Chat | ReadonlyArray<Chat>> {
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
        const rows = yield* Effect.forEach(
          Arr.ensure(given),
          (chat) => SchemaRowCodec.encodeInsert(Chat)(chat),
          { concurrency: 1 },
        )

        if (Arr.isReadonlyArrayNonEmpty(rows)) {
          yield* db.insert(chats).values(rows).pipe(DbQuery.orDie)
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
