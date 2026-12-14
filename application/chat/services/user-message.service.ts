import { Context, Effect, Layer, type Types } from 'effect'

import type { ChatNotFoundError } from '#chat/domain/chat.model'
import type { Message, MessageNotFoundError } from '#chat/domain/message.model'
import { ChatService } from '#chat/services/chat.service'
import { MessageService, type MessageWhere } from '#chat/services/message.service'

/** A user's messages, as their owner sees them: another user's chat or message is not found. */
export class UserMessageService extends Context.Service<
  UserMessageService,
  {
    /** The messages of the user's chat `where` names, in creation order. */
    readonly getMany: (
      where: Types.Simplify<Pick<MessageWhere, 'chatId' | 'userId'>>,
    ) => Effect.Effect<ReadonlyArray<Message>, ChatNotFoundError>
    readonly getOne: (where: MessageWhere) => Effect.Effect<Message, MessageNotFoundError>
  }
>()('@app-template/application/chat/services/UserMessageService', {
  make: Effect.gen(function* () {
    const chats = yield* ChatService
    const messages = yield* MessageService

    // A message holds its chat's id, not its owner, so the chat is read for the owner first.
    const getMany = Effect.fn('UserMessageService.getMany')(function* ({
      chatId,
      userId,
    }: Types.Simplify<Pick<MessageWhere, 'chatId' | 'userId'>>) {
      yield* chats.getOne({ id: chatId, userId })
      return yield* messages.getMany({ chatId })
    })

    // The message's key, its chat and its owner alone: a whole `Message` would filter by each field.
    const getOne = Effect.fn('UserMessageService.getOne')((where: MessageWhere) =>
      messages.getOne({ id: where.id, chatId: where.chatId, userId: where.userId }),
    )

    return { getMany, getOne }
  }),
}) {
  static readonly layerNoDeps = Layer.effect(this, this.make)
  static readonly layer = this.layerNoDeps.pipe(
    Layer.provide([ChatService.layer, MessageService.layer]),
  )
}
