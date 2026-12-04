import { Context, Effect, Layer, type Types } from 'effect'
import type { SetOptional, SetRequired } from 'type-fest'

import type { UserId } from '@app-template/application/user'
import { ChatRepository, Where } from '@app-template/kernel/data'
import { RowCodec } from '@app-template/packages/schema'

import { Chat, ChatNotFoundError } from '#chat/domain/chat.model'
import { ChatError } from '#chat/domain/chat-error'

/**
 * A chat by id, narrowed by its owner or by the title it must still hold, none for untitled. A
 * call on a user's behalf requires the owner, so none reaches another's.
 */
export type ChatWhere = Types.Simplify<
  SetOptional<Pick<Chat, 'id' | 'userId' | 'title'>, 'userId' | 'title'>
>

export class ChatService extends Context.Service<
  ChatService,
  {
    readonly create: (userId: UserId) => Effect.Effect<Chat>
    /** The user's chats, the newest created first. */
    readonly list: (userId: UserId) => Effect.Effect<ReadonlyArray<Chat>>
    /** The chat of the user `where` names; another's is not found. */
    readonly getOne: (
      where: Types.Simplify<SetRequired<ChatWhere, 'userId'>>,
    ) => Effect.Effect<Chat, ChatError>
    /**
     * Sets `fields` alone, a user's rename the title, a cut the context, on the chat `where`
     * finds and moves its `updatedAt`.
     */
    readonly update: (
      fields: Partial<Pick<Chat, 'title' | 'context'>>,
      where: ChatWhere,
    ) => Effect.Effect<Chat, ChatError>
    /** Removes the chat of the user `where` names, with its messages and Runs; another's is not found. */
    readonly delete: (
      where: Types.Simplify<SetRequired<ChatWhere, 'userId'>>,
    ) => Effect.Effect<void, ChatError>
  }
>()('@app-template/application/chat/services/ChatService', {
  make: Effect.gen(function* () {
    const chats = yield* ChatRepository

    const create = Effect.fn('ChatService.create')(function* (userId: UserId) {
      const { set, row } = yield* RowCodec.makeInsert(Chat)({ userId })

      yield* chats.insert(row)
      return new Chat(set)
    })

    const list = Effect.fn('ChatService.list')(
      (userId: UserId) => chats.selectMany(Where.encode({ userId })),
      Effect.flatMap((rows) => RowCodec.decodeMany(Chat)(rows)),
    )

    const getOne = Effect.fn('ChatService.getOne')(
      (where: ChatWhere) => chats.selectOne(Where.encode(where)),
      Effect.flatMap((row) => RowCodec.decodeOne(Chat)(row)),
      (found, where) =>
        Effect.flatMap(found, (chat) =>
          Effect.fromOption(
            chat,
            () => new ChatError({ reason: new ChatNotFoundError({ id: where.id }) }),
          ),
        ),
    )

    const update = Effect.fn('ChatService.update')(function* (
      fields: Partial<Pick<Chat, 'title' | 'context'>>,
      where: ChatWhere,
    ) {
      const chat = yield* getOne(where)
      const { set, row } = yield* RowCodec.makeUpdate(Chat)({ id: chat.id, ...fields })

      // Only `fields` and the time, under the `where` again, so a rival's column keeps its value.
      yield* chats.update(row, Where.encode(where))
      return new Chat({ ...chat, ...set })
    })

    const remove = Effect.fn('ChatService.delete')(function* (
      where: Types.Simplify<SetRequired<ChatWhere, 'userId'>>,
    ) {
      yield* getOne(where)

      // Under the owner again; the cascade takes the messages and the Runs, by their key to the chat.
      yield* chats.delete(Where.encode(where))
    })

    return { create, list, getOne, update, delete: remove }
  }),
}) {
  static readonly layerNoDeps = Layer.effect(this, this.make)
  static readonly layer = this.layerNoDeps.pipe(Layer.provide(ChatRepository.layer))
}
