import { Array as Arr, Context, Effect, Layer, Option, pipe } from 'effect'

import {
  DatabaseClient,
  EntityOrder,
  type MessageColumns,
  messages,
} from '@app-template/kernel/data'
import { DbQuery } from '@app-template/packages/db'

import {
  type MessageEntity,
  type MessageEntityWhere,
  MessageStatement,
} from '#chat/infra/data/message.entity'

/** Every read is in creation order and nests the Runs `MessageStatement.buildEntity` picks from. */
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
        Effect.map((rows) => Arr.map(rows, (row) => MessageStatement.buildEntity(row))),
        DbQuery.orDie,
      ),
      selectOne: Effect.fn('MessageRepository.selectOne')(
        (where) => db.query.messages.findFirst({ where, ...read }),
        Effect.map((row) =>
          pipe(
            row,
            Option.fromUndefinedOr,
            Option.map((found) => MessageStatement.buildEntity(found)),
          ),
        ),
        DbQuery.orDie,
      ),
    }
  }),
}) {
  static readonly layer = Layer.effect(this, this.make)
}
