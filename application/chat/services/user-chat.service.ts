import { Context, Effect, Layer, Option, type Types } from 'effect'
import type { SetRequired } from 'type-fest'

import type { UserId } from '@app-template/application/user/model'

import type { Chat, ChatNotFoundError, ChatTitle } from '#chat/domain/chat.model'
import { ChatService, type ChatWhere } from '#chat/services/chat.service'

/** A chat by its id, of the user `userId` names, so none reaches another's. */
export type UserChatWhere = Types.Simplify<SetRequired<Pick<ChatWhere, 'id' | 'userId'>, 'userId'>>

/** A user's chats, as their owner sees them: another user's chat is not found. */
export class UserChatService extends Context.Service<
  UserChatService,
  {
    /** A new untitled chat of the user. */
    readonly create: (userId: UserId) => Effect.Effect<Chat>
    /** The user's chats, the newest created first. */
    readonly list: (userId: UserId) => Effect.Effect<ReadonlyArray<Chat>>
    readonly getOne: (where: UserChatWhere) => Effect.Effect<Chat, ChatNotFoundError>
    /** Sets the title of the user's chat `where` names, and nothing else of it. */
    readonly rename: (
      where: UserChatWhere,
      title: ChatTitle,
    ) => Effect.Effect<Chat, ChatNotFoundError>
    /** Removes the user's chat `where` names, with its messages and Runs. */
    readonly delete: (where: UserChatWhere) => Effect.Effect<void, ChatNotFoundError>
  }
>()('@app-template/application/chat/services/UserChatService', {
  make: Effect.gen(function* () {
    const chats = yield* ChatService

    // Each method passes the chat's key and its owner alone: a whole `Chat` given as `where` would
    // filter by each of its fields.
    const getOne = Effect.fn('UserChatService.getOne')((where: UserChatWhere) =>
      chats.getOne({ id: where.id, userId: where.userId }),
    )

    const rename = Effect.fn('UserChatService.rename')((where: UserChatWhere, title: ChatTitle) =>
      chats.update({ title: Option.some(title) }, { id: where.id, userId: where.userId }),
    )

    const remove = Effect.fn('UserChatService.delete')((where: UserChatWhere) =>
      chats.delete({ id: where.id, userId: where.userId }),
    )

    return { create: chats.create, list: chats.list, getOne, rename, delete: remove }
  }),
}) {
  static readonly layerNoDeps = Layer.effect(this, this.make)
  static readonly layer = this.layerNoDeps.pipe(Layer.provide(ChatService.layer))
}
