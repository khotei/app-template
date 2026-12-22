import { Array as Arr, Context, Effect, Layer, Option, pipe, Schema, type Types } from 'effect'

import {
  DatabaseClient,
  EntityOrder,
  type FilterOf,
  MessageColumns,
  messages,
  RunColumns,
} from '@app-template/kernel/data'
import { DbQuery, type Keyed } from '@app-template/packages/db'

/**
 * A message with its Run, flat: a user's the newest that answers it, an assistant's the one that
 * wrote it. Every read nests both and picks the Run with `toRow`.
 */
export const MessageEntity = Schema.Struct({
  ...MessageColumns.fields,
  run: Schema.NullOr(RunColumns),
})
export type MessageEntity = typeof MessageEntity.Type

/** A read names the chat and its user, narrowed by the rest. */
export type MessageEntityWhere = Keyed<
  Keyed<FilterOf<'messages'>, MessageColumns, 'chatId'>,
  MessageColumns,
  'userId'
>

type MessageRead = Types.Simplify<
  MessageColumns & { readonly newestRun: RunColumns | null; readonly replyOf: RunColumns | null }
>

const toRow = ({ newestRun, replyOf, ...message }: MessageRead): MessageEntity => ({
  ...message,
  run: { assistant: replyOf, user: newestRun }[message.author],
})

/** Every read is in creation order and nests the Runs `toRow` picks from. */
const read = {
  orderBy: EntityOrder.inCreationOrder,
  with: { newestRun: { orderBy: EntityOrder.newestFirst }, replyOf: true },
} as const

export class MessageRepository extends Context.Service<
  MessageRepository,
  {
    /** A message is never changed. */
    readonly insert: (message: MessageColumns) => Effect.Effect<void>
    /** Returns the first row in creation order where `where` holds. */
    readonly selectOne: (where: MessageEntityWhere) => Effect.Effect<Option.Option<MessageEntity>>
    /** Returns the rows where `where` holds, in creation order, a tie broken by id. */
    readonly selectMany: (where: MessageEntityWhere) => Effect.Effect<ReadonlyArray<MessageEntity>>
  }
>()('@app-template/application/core/chat/infra/data/MessageRepository', {
  make: Effect.gen(function* () {
    const db = yield* DatabaseClient
    return {
      insert: Effect.fn('MessageRepository.insert')(
        (message) => db.insert(messages).values(message),
        DbQuery.orDie,
      ),
      selectMany: Effect.fn('MessageRepository.selectMany')(
        (where) => db.query.messages.findMany({ where, ...read }),
        Effect.map((rows) => Arr.map(rows, (row) => toRow(row))),
        DbQuery.orDie,
      ),
      selectOne: Effect.fn('MessageRepository.selectOne')(
        (where) => db.query.messages.findFirst({ where, ...read }),
        Effect.map((row) =>
          pipe(
            row,
            Option.fromUndefinedOr,
            Option.map((found) => toRow(found)),
          ),
        ),
        DbQuery.orDie,
      ),
    }
  }),
}) {
  static readonly layer = Layer.effect(this, this.make)
}
