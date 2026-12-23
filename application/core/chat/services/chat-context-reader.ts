import { Context, Effect, Layer, Option, type Types } from 'effect'

import { EntityOrder } from '@app-template/kernel/data'

import type { ChatContext } from '#chat/domain/chat-context/chat-context.model'
import type { Chat, ChatNotFoundError } from '#chat/domain/chat/chat.model'
import type { Message } from '#chat/domain/message/message.model'
import { ChatRepository } from '#chat/infra/data/chat.repository'
import { MessageRepository } from '#chat/infra/data/message.repository'

/** The chat `chatId` names, of the user `userId` names, so none reads another's context. */
export type ContextChatWhere = Types.Simplify<Pick<Chat, 'userId'> & Pick<Message, 'chatId'>>

/**
 * A chat's context as stored: what its last cut compacted, with the head it kept, and the
 * messages from that head, every message of an uncut chat.
 */
export interface StoredChatContext {
  readonly context: Option.Option<ChatContext>
  readonly messages: ReadonlyArray<Message>
}

/** Reads a chat's stored context, for its reply and for its cut. */
export class ChatContextReader extends Context.Service<
  ChatContextReader,
  {
    /** The stored context of the chat `where` names, read once; it builds nothing. */
    readonly read: (where: ContextChatWhere) => Effect.Effect<StoredChatContext, ChatNotFoundError>
  }
>()('@app-template/application/core/chat/services/ChatContextReader', {
  make: Effect.gen(function* () {
    const chats = yield* ChatRepository
    const messages = yield* MessageRepository

    const read = Effect.fn('ChatContextReader.read')(function* ({
      chatId,
      userId,
    }: ContextChatWhere) {
      const { context } = yield* chats.getOne({ id: chatId, userId })
      const stored = yield* messages.selectMany(
        {
          chatId,
          userId,
          ...Option.match(context, {
            onNone: () => ({}),
            onSome: ({ headMessageId }) => ({ id: { from: headMessageId } }),
          }),
        },
        { orderBy: EntityOrder.inCreationOrder },
      )
      return { context, messages: stored }
    })

    return { read }
  }),
}) {
  static readonly layerNoDeps = Layer.effect(this, this.make)
  static readonly layer = this.layerNoDeps.pipe(
    Layer.provide([ChatRepository.layer, MessageRepository.layer]),
  )
}
