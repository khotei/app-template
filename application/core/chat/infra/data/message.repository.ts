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

import type {
  AssistantMessageFields,
  UserMessageFields,
} from '#chat/domain/message/message-factory'
import {
  AssistantMessage,
  Message,
  MessageNotFoundError,
  UserMessage,
} from '#chat/domain/message/message.model'

/** A read of many names the chat and its user, narrowed by the ids from or to one. */
export type MessagesWhere = Types.Simplify<
  Pick<Message, 'chatId' | 'userId'> & { readonly id?: WhereRange<Message['id']> }
>

/** A message by its id, in its chat, of its user. */
export type MessageWhere = Types.Simplify<Pick<Message, 'chatId' | 'id' | 'userId'>>

type MessageRead = Types.Simplify<
  MessageColumns & {
    readonly assistantMessageRun: RunColumns | null
    readonly userMessageRun: RunColumns | null
  }
>

/** A message's row with the Run its author reads it with: a user's newest, an assistant's own. */
const toRow = ({ assistantMessageRun, userMessageRun, ...message }: MessageRead) => ({
  ...message,
  run: { assistant: assistantMessageRun, user: userMessageRun }[message.author],
})

/** Every read is in creation order and nests the Runs `toRow` picks from. */
const read = {
  orderBy: EntityOrder.inCreationOrder,
  with: { assistantMessageRun: true, userMessageRun: { orderBy: EntityOrder.newestFirst } },
} as const

export class MessageRepository extends Context.Service<
  MessageRepository,
  {
    /**
     * Stores the message `fields` make, its id and time minted here, and returns it as its
     * author's variant, before the Run it is read with: a user's before its first Run, an
     * assistant's before the Run it completes; a message is never changed.
     */
    readonly insert: {
      (fields: UserMessageFields): Effect.Effect<Omit<UserMessage, 'run'>>
      (fields: AssistantMessageFields): Effect.Effect<Omit<AssistantMessage, 'run'>>
    }
    /** The message `where` names, with its Run. */
    readonly getOne: (where: MessageWhere) => Effect.Effect<Message, MessageNotFoundError>
    /** The messages where `where` holds, in creation order, a tie broken by id. */
    readonly selectMany: (where: MessagesWhere) => Effect.Effect<ReadonlyArray<Message>>
  }
>()('@app-template/application/core/chat/infra/data/MessageRepository', {
  make: Effect.gen(function* () {
    const db = yield* DatabaseClient

    const insertMade = Effect.fn('MessageRepository.insert')(function* (
      fields: AssistantMessageFields | UserMessageFields,
    ) {
      const { row, set } = yield* Match.value(fields).pipe(
        Match.discriminatorsExhaustive('author')({
          assistant: (assistant) => SchemaRowCodec.makeInsert(AssistantMessage)(assistant),
          user: (user) => SchemaRowCodec.makeInsert(UserMessage)(user),
        }),
      )

      yield* DbQuery.orDie(db.insert(messages).values(row))
      return set
    })
    // Each fields' author picks its variant, which the overload it matches answers.
    function insert(fields: UserMessageFields): Effect.Effect<Omit<UserMessage, 'run'>>
    function insert(fields: AssistantMessageFields): Effect.Effect<Omit<AssistantMessage, 'run'>>
    function insert(
      fields: AssistantMessageFields | UserMessageFields,
    ): Effect.Effect<Omit<AssistantMessage, 'run'> | Omit<UserMessage, 'run'>> {
      return insertMade(fields)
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
