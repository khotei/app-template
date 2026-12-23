import {
  Array as Arr,
  Context,
  Effect,
  Layer,
  Match,
  Option,
  pipe,
  Predicate,
  Schema,
  Struct,
  type Types,
} from 'effect'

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
import { SchemaRowCodec } from '@app-template/packages/schema'

import type { MessageFields } from '#chat/domain/message/message-factory'
import { Message, MessageNotFoundError } from '#chat/domain/message/message.model'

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
  (message: Message): message is (typeof Message.cases)[A]['Type'] =>
    Predicate.isUndefined(author) || Message.isAnyOf([author])(message)

type MessageRead = Types.Simplify<
  MessageColumns & {
    readonly assistantMessageRun: RunColumns | null
    readonly userMessageRun: RunColumns | null
  }
>

/** A message's row with the Run its author reads it with: a user's newest, an assistant's own. */
const toRow = ({ assistantMessageRun, userMessageRun, ...message }: MessageRead) => ({
  ...message,
  run: Match.value(message).pipe(
    Match.discriminatorsExhaustive('author')({
      assistant: () => assistantMessageRun,
      user: () => userMessageRun,
    }),
  ),
})

/** Every read nests the Runs `toRow` picks from, a user message's newest first. */
const withRuns = {
  assistantMessageRun: true,
  userMessageRun: { orderBy: EntityOrder.newestFirst },
} as const

export class MessageRepository extends Context.Service<
  MessageRepository,
  {
    /**
     * Stores the message `fields` make, its id and time minted here, and returns the fields with
     * them, before the Run it is read with: a user's before its first Run, an assistant's before
     * the Run it completes; a message is never changed.
     */
    readonly insert: <F extends MessageFields>(
      fields: F,
    ) => Effect.Effect<F & Pick<Message, 'createdAt' | 'id'>>
    /** The message `where` names, with its Run, as the variant of the author `where` names. */
    readonly getOne: <A extends Message['author'] = Message['author']>(
      where: MessageWhere<A>,
    ) => Effect.Effect<(typeof Message.cases)[A]['Type'], MessageNotFoundError>
    /**
     * The messages where `where` holds, in the order `options` names; with none, in no stated
     * order.
     */
    readonly selectMany: (
      where: MessagesWhere,
      options?: SelectOptionsOf<'messages'>,
    ) => Effect.Effect<ReadonlyArray<Message>>
  }
>()('@app-template/application/core/chat/infra/data/MessageRepository', {
  make: Effect.gen(function* () {
    const db = yield* DatabaseClient
    return {
      getOne: Effect.fn('MessageRepository.getOne')(function* <
        A extends Message['author'] = Message['author'],
      >(where: MessageWhere<A>) {
        // WORKAROUND(no issue): Drizzle's filter type does not resolve over a generic author, so the
        // where is widened to either author; remove once `Where.encode(where)` compiles over `A`.
        const read: MessageWhere = where
        const row = yield* DbQuery.orDie(
          db.query.messages.findFirst({ where: Where.encode(read), with: withRuns }),
        )
        const found = yield* SchemaRowCodec.decodeUnknownOne(
          Message.pipe(Schema.refine(hasAuthor(where.author))),
        )(
          pipe(
            row,
            Option.fromUndefinedOr,
            Option.map((stored) => toRow(stored)),
          ),
        )
        return yield* Effect.fromOption(found, () => new MessageNotFoundError({ id: where.id }))
      }),
      insert: Effect.fn('MessageRepository.insert')(function* <F extends MessageFields>(fields: F) {
        const { row, set } = yield* SchemaRowCodec.makeInsert(Message.cases[fields.author])(fields)

        yield* DbQuery.orDie(db.insert(messages).values(row))
        return { ...fields, ...Struct.pick(set, ['createdAt', 'id']) }
      }),
      selectMany: Effect.fn('MessageRepository.selectMany')(
        (where, options) =>
          db.query.messages.findMany({ ...options, where: Where.encode(where), with: withRuns }),
        Effect.map((rows) => Arr.map(rows, (row) => toRow(row))),
        DbQuery.orDie,
        Effect.flatMap((rows) => SchemaRowCodec.decodeUnknownMany(Message)(rows)),
      ),
    }
  }),
}) {
  static readonly layer = Layer.effect(this, this.make)
}
