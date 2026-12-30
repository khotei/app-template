import { Context, Effect, Layer, Option, type Types } from 'effect'

import type { Chat, ChatContext, ChatNotFoundError } from '@app-template/domain/chat'
import { EntityOrder } from '@app-template/kernel/data'

import { ChatRepository } from '#chat/infra/data/chat.repository'
import { MessageRepository } from '#chat/infra/data/message.repository'

/** A chat by its id, of the user `userId` names, so none reads another's context. */
export type ContextChatWhere = Types.Simplify<Pick<Chat, 'id' | 'userId'>>

/** Reads a chat's stored context, for its reply and for its compaction. */
export class ChatContextReader extends Context.Service<
  ChatContextReader,
  {
    /** The stored context of the chat `where` names, read once; it builds nothing. */
    readonly read: (where: ContextChatWhere) => Effect.Effect<ChatContext, ChatNotFoundError>
  }
>()('@app-template/application/core/modules/core/chat/services/ChatContextReader', {
  make: Effect.gen(function* () {
    const chats = yield* ChatRepository
    const messages = yield* MessageRepository

    const read = Effect.fn('ChatContextReader.read')(function* ({ id, userId }: ContextChatWhere) {
      const { compacted } = yield* chats.getOne({ id, userId })
      const stored = yield* messages.select(
        {
          chatId: id,
          userId,
          ...Option.match(compacted, {
            onNone: () => ({}),
            onSome: ({ headMessageId }) => ({ id: { from: headMessageId } }),
          }),
        },
        { orderBy: EntityOrder.earliest },
      )
      return { compacted, messages: stored }
    })

    return { read }
  }),
}) {
  static readonly layerNoDeps = Layer.effect(this, this.make)
  static readonly layer = this.layerNoDeps.pipe(
    Layer.provide([ChatRepository.layer, MessageRepository.layer]),
  )
}
