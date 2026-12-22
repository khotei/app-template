import { Context, Effect, Layer, type Types } from 'effect'

import { Where, type WhereValue } from '@app-template/kernel/data'
import { SchemaRowCodec } from '@app-template/packages/schema'

import { Message, MessageNotFoundError } from '#chat/domain/message/message.model'
import { MessageRepository } from '#chat/infra/data/message.repository'

/** A message by id in its chat, of the user `userId` names, so none reads another's. */
export type MessageWhere = Types.Simplify<Pick<Message, 'chatId' | 'id' | 'userId'>>

/**
 * A chat's messages, those `id` names when given: one, a list or a range of ids; of the user
 * `userId` names when given, so a read on a user's behalf reaches none of another's.
 */
export type MessageManyWhere = {
  readonly chatId: Message['chatId']
  readonly id?: WhereValue<Message['id']>
  readonly userId?: Message['userId']
}

export class MessageStore extends Context.Service<
  MessageStore,
  {
    readonly create: (fields: typeof Message.jsonCreate.Type) => Effect.Effect<Message>
    readonly getOne: (where: MessageWhere) => Effect.Effect<Message, MessageNotFoundError>
    /** The chat's messages `where` finds, in creation order. */
    readonly getMany: (where: MessageManyWhere) => Effect.Effect<ReadonlyArray<Message>>
  }
>()('@app-template/application/core/chat/services/message/MessageStore', {
  make: Effect.gen(function* () {
    const messages = yield* MessageRepository

    const create = Effect.fn('MessageStore.create')(function* (
      fields: typeof Message.jsonCreate.Type,
    ) {
      const { set, row } = yield* SchemaRowCodec.makeInsert(Message)(fields)

      yield* messages.insert(row)
      return new Message(set)
    })

    const getOne = Effect.fn('MessageStore.getOne')(
      (where: MessageWhere) => messages.selectOne(Where.encode(where)),
      Effect.flatMap((row) => SchemaRowCodec.decodeOne(Message)(row)),
      (found, where) =>
        Effect.flatMap(found, (message) =>
          Effect.fromOption(message, () => new MessageNotFoundError({ id: where.id })),
        ),
    )

    const getMany = Effect.fn('MessageStore.getMany')(
      (where: MessageManyWhere) => messages.selectMany(Where.encode(where)),
      Effect.flatMap((rows) => SchemaRowCodec.decodeMany(Message)(rows)),
    )

    return { create, getMany, getOne }
  }),
}) {
  static readonly layerNoDeps = Layer.effect(this, this.make)
  static readonly layer = this.layerNoDeps.pipe(Layer.provide(MessageRepository.layer))
}
