import { Array as Arr, Context, Effect, Layer, Match, Option, pipe, type Types } from 'effect'

import {
  DatabaseClient,
  EntityOrder,
  type MessageColumns,
  messages,
  type RunColumns,
  Where,
  type WhereRange,
} from '@app-template/kernel/data'
import { DbQuery } from '@app-template/packages/db'
import { SchemaRowCodec } from '@app-template/packages/schema'

import type { AssistantMessageInput, UserMessageInput } from '#chat/domain/message/message-factory'
import {
  AssistantMessage,
  Message,
  MessageNotFoundError,
  UserMessage,
} from '#chat/domain/message/message.model'

/** A read of many names the chat and its user, narrowed by the ids from or to one. */
export type MessageWhere = Types.Simplify<
  Pick<Message, 'chatId' | 'userId'> & { readonly id?: WhereRange<Message['id']> }
>

/** A message by its id, in its chat, of its user. */
export type MessageKeyWhere = Types.Simplify<Pick<Message, 'chatId' | 'id' | 'userId'>>

type MessageRead = Types.Simplify<
  MessageColumns & { readonly newestRun: RunColumns | null; readonly replyOf: RunColumns | null }
>

/** A message's row with the Run its author reads it with: a user's newest, an assistant's own. */
const toRow = ({ newestRun, replyOf, ...message }: MessageRead) => ({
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
    /**
     * Stores the message `message` makes, its id and time minted here, and returns it as its
     * author's variant, before the Run it is read with: a user's before its first Run, an
     * assistant's before the Run it completes; a message is never changed.
     */
    readonly insert: {
      (message: UserMessageInput): Effect.Effect<Omit<UserMessage, 'run'>>
      (message: AssistantMessageInput): Effect.Effect<Omit<AssistantMessage, 'run'>>
    }
    /** The message `where` names, with its Run. */
    readonly getOne: (where: MessageKeyWhere) => Effect.Effect<Message, MessageNotFoundError>
    /** The messages where `where` holds, in creation order, a tie broken by id. */
    readonly selectMany: (where: MessageWhere) => Effect.Effect<ReadonlyArray<Message>>
  }
>()('@app-template/application/core/chat/infra/data/MessageRepository', {
  make: Effect.gen(function* () {
    const db = yield* DatabaseClient

    const insertMade = Effect.fn('MessageRepository.insert')(function* (
      message: AssistantMessageInput | UserMessageInput,
    ) {
      const { row, set } = yield* Match.value(message).pipe(
        Match.discriminatorsExhaustive('author')({
          assistant: (assistant) => SchemaRowCodec.makeInsert(AssistantMessage)(assistant),
          user: (user) => SchemaRowCodec.makeInsert(UserMessage)(user),
        }),
      )

      yield* DbQuery.orDie(db.insert(messages).values(row))
      return set
    })
    // Each input's author picks its variant, which the overload it matches answers.
    function insert(message: UserMessageInput): Effect.Effect<Omit<UserMessage, 'run'>>
    function insert(message: AssistantMessageInput): Effect.Effect<Omit<AssistantMessage, 'run'>>
    function insert(
      message: AssistantMessageInput | UserMessageInput,
    ): Effect.Effect<Omit<AssistantMessage, 'run'> | Omit<UserMessage, 'run'>> {
      return insertMade(message)
    }

    return {
      getOne: Effect.fn('MessageRepository.getOne')(function* (where) {
        const row = yield* DbQuery.orDie(
          db.query.messages.findFirst({ where: Where.encode(where), ...read }),
        )
        const found = yield* SchemaRowCodec.decodeUnknownOne(Message)(
          pipe(
            row,
            Option.fromUndefinedOr,
            Option.map((stored) => toRow(stored)),
          ),
        )
        return yield* Effect.fromOption(found, () => new MessageNotFoundError({ id: where.id }))
      }),
      insert,
      selectMany: Effect.fn('MessageRepository.selectMany')(
        (where) => db.query.messages.findMany({ where: Where.encode(where), ...read }),
        Effect.map((rows) => Arr.map(rows, (row) => toRow(row))),
        DbQuery.orDie,
        Effect.flatMap((rows) => SchemaRowCodec.decodeUnknownMany(Message)(rows)),
      ),
    }
  }),
}) {
  static readonly layer = Layer.effect(this, this.make)
}
