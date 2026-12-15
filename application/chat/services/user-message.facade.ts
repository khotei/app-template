import { Context, Effect, Layer, type Types } from 'effect'

import type { ChatNotFoundError } from '#chat/domain/chat.model'
import type { Message, MessageNotFoundError } from '#chat/domain/message.model'
import { ChatStore } from '#chat/services/chat-store.service'
import { MessageStore } from '#chat/services/message-store.service'

/** A message by its id in its chat, of the user `userId` names, so none reads another's. */
export type UserMessageWhere = Types.Simplify<Pick<Message, 'id' | 'chatId' | 'userId'>>

/** A user's messages, as their owner sees them: another user's chat or message is not found. */
export class UserMessageFacade extends Context.Service<
  UserMessageFacade,
  {
    /** The messages of the user's chat `where` names, in creation order. */
    readonly getMany: (
      where: Types.Simplify<Pick<UserMessageWhere, 'chatId' | 'userId'>>,
    ) => Effect.Effect<ReadonlyArray<Message>, ChatNotFoundError>
    readonly getOne: (where: UserMessageWhere) => Effect.Effect<Message, MessageNotFoundError>
  }
>()('@app-template/application/chat/services/UserMessageFacade', {
  make: Effect.gen(function* () {
    const chats = yield* ChatStore
    const messages = yield* MessageStore

    // A message holds its chat's id, not its owner, so the chat is read for the owner first.
    const getMany = Effect.fn('UserMessageFacade.getMany')(function* ({
      chatId,
      userId,
    }: Types.Simplify<Pick<UserMessageWhere, 'chatId' | 'userId'>>) {
      yield* chats.getOne({ id: chatId, userId })
      return yield* messages.getMany({ chatId })
    })

    // The message's key, its chat and its owner alone: a whole `Message` would filter by each field.
    const getOne = Effect.fn('UserMessageFacade.getOne')((where: UserMessageWhere) =>
      messages.getOne({ id: where.id, chatId: where.chatId, userId: where.userId }),
    )

    return { getMany, getOne }
  }),
}) {
  static readonly layerNoDeps = Layer.effect(this, this.make)
  static readonly layer = this.layerNoDeps.pipe(
    Layer.provide([ChatStore.layer, MessageStore.layer]),
  )
}
