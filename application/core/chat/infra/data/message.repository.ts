import { desc, inArray } from 'drizzle-orm'

import { Array as Arr, Context, Effect, Layer, Match, Option, Predicate, type Types } from 'effect'

import {
  DatabaseClient,
  EntityOrder,
  type MessageColumns,
  messages,
  type RunColumns,
  type SelectOptionsOf,
  Where,
  type WhereRange,
} from '@app-template/kernel/data'
import { DbQuery } from '@app-template/packages/db'
import { type InsertOf, SchemaRowCodec } from '@app-template/packages/schema'

import { Message, MessageNotFoundError } from '#chat/domain/message/message.model'
import { activeRunStatuses } from '#chat/domain/run/run.model'

/** A message an insert stores: a user's or an assistant's less its Run, a row of its own. */
export type MessageInsert = InsertOf<typeof Message>

/** A read of many names the chat and its user, narrowed by the ids from or to one. */
export type MessagesWhere = Types.Simplify<
  Pick<Message, 'chatId' | 'userId'> & { readonly id?: WhereRange<Message['id']> }
>

/** The author a read narrows to: left out while it reads either, required once it names one. */
type MessageAuthorWhere<A extends Message['author']> = [Message['author']] extends [A]
  ? { readonly author?: A }
  : { readonly author: A }

/** A message by its id, in its chat, of its user, narrowed by its author. */
export type MessageWhere<A extends Message['author'] = Message['author']> = MessageAuthorWhere<A> &
  Types.Simplify<Pick<Message, 'chatId' | 'id' | 'userId'>>

/** Whether a message is by `author`; any message when none is named. */
const hasAuthor =
  <A extends Message['author']>(author: A | undefined) =>
  (message: Message): message is Extract<Message, { readonly author: A }> =>
    Predicate.isUndefined(author) || Message.isAnyOf([author])(message)

type MessageRead = Types.Simplify<
  MessageColumns & {
    readonly assistantMessageRun: RunColumns | null
    readonly userMessageRun: RunColumns | null
  }
>

/**
 * A message's row with the Run its author reads it with: a user's active, else its newest, an
 * assistant's own.
 */
const toRow = ({ assistantMessageRun, userMessageRun, ...message }: MessageRead) => ({
  ...message,
  run: Match.value(message).pipe(
    Match.discriminatorsExhaustive('author')({
      assistant: () => assistantMessageRun,
      user: () => userMessageRun,
    }),
  ),
})

/**
 * A user message's active Run, else its newest: by time alone, a failed Run dated later, by a rival
 * retry or another clock, would hide the queued one from its worker.
 */
const buildActiveThenNewestFirst: SelectOptionsOf<'runs'>['orderBy'] = (run) => [
  desc(inArray(run.status, activeRunStatuses)),
  ...EntityOrder.buildNewestFirst(run),
]

/** Every read nests the Runs `toRow` picks from. */
const withRuns = {
  assistantMessageRun: true,
  userMessageRun: { orderBy: buildActiveThenNewestFirst },
} as const

export class MessageRepository extends Context.Service<
  MessageRepository,
  {
    /**
     * Stores the message, or each of a list in one statement, and returns what it was handed. The
     * Run a message holds is not stored here: its caller writes it after the message, which the
     * Run's row references. A message is never changed.
     */
    readonly insert: {
      <M extends MessageInsert>(message: M): Effect.Effect<M>
      <M extends MessageInsert>(messages: ReadonlyArray<M>): Effect.Effect<ReadonlyArray<M>>
    }
    /** The message `where` names, with its Run, as the variant of the author `where` names. */
    readonly getOne: <A extends Message['author'] = Message['author']>(
      where: MessageWhere<A>,
    ) => Effect.Effect<Extract<Message, { readonly author: A }>, MessageNotFoundError>
    /**
     * The messages where `where` holds, in the order `options` names; with none, in no stated
     * order.
     */
    readonly select: (
      where: MessagesWhere,
      options?: SelectOptionsOf<'messages'>,
    ) => Effect.Effect<ReadonlyArray<Message>>
  }
>()('@app-template/application/core/chat/infra/data/MessageRepository', {
  make: Effect.gen(function* () {
    const db = yield* DatabaseClient

    const read = (
      where: MessageWhere | MessagesWhere,
      options?: Partial<SelectOptionsOf<'messages'>> & { readonly limit?: number },
    ) =>
      db.query.messages.findMany({ ...options, where: Where.encode(where), with: withRuns }).pipe(
        Effect.map((rows) => Arr.map(rows, (row) => toRow(row))),
        DbQuery.orDie,
        Effect.flatMap((rows) => SchemaRowCodec.decodeUnknownMany(Message)(rows)),
      )

    return {
      getOne: Effect.fn('MessageRepository.getOne')(function* <
        A extends Message['author'] = Message['author'],
      >(where: MessageWhere<A>) {
        const found = yield* read(where, { limit: 1 })
        const message = yield* Effect.fromOption(
          Arr.head(found),
          () => new MessageNotFoundError({ id: where.id }),
        )
        // The read filters by the author, so a row by another is a defect, not an absence.
        return yield* Effect.fromOption(
          Option.liftPredicate(message, (read) => hasAuthor(where.author)(read)),
        ).pipe(Effect.orDie)
      }),
      insert: Effect.fn('MessageRepository.insert')(function* <
        G extends MessageInsert | ReadonlyArray<MessageInsert>,
      >(given: G): Effect.fn.Return<G> {
        const rows = yield* Effect.forEach(Arr.ensure(given), (message) =>
          SchemaRowCodec.encodeInsert(Message)(message),
        )

        if (Arr.isReadonlyArrayNonEmpty(rows)) {
          yield* DbQuery.orDie(db.insert(messages).values(rows))
        }
        return given
      }),
      select: Effect.fn('MessageRepository.select')((where, options) => read(where, options)),
    }
  }),
}) {
  static readonly layer = Layer.effect(this, this.make)
}
