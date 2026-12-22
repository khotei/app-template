import { Context, Effect, Layer, type Option, type Types } from 'effect'

import { UserLlmUsageMeter } from '@app-template/application/usage'

import type { Chat, ChatContext, ChatNotFoundError } from '#chat/domain/chat/chat.model'
import type { ContextMessage, Message } from '#chat/domain/message/message.model'
import { ChatAssistant } from '#chat/infra/adapters/chat-assistant.llm'
import { ChatRepository } from '#chat/infra/data/chat.repository'
import { MessageRepository } from '#chat/infra/data/message.repository'
import { ChatContextTokensLimit } from '#chat/use-cases/reply-to-message/chat-context-tokens-limit'

/** The assistant's failures, named through it, as a service imports no part of the kernel that calls out. */
type ChatAssistantError = Effect.Error<ReturnType<ChatAssistant['Service']['summarise']>>

/** The chat `chatId` names, of the user `userId` names, so none reads another's context. */
export type ContextChatWhere = Types.Simplify<Pick<Chat, 'userId'> & Pick<Message, 'chatId'>>

/** Builds a chat's context for its reply and for its cut. */
export class ChatContextBuilder extends Context.Service<
  ChatContextBuilder,
  {
    /**
     * The context of the chat `where` names, as a reply sends it: every message of an uncut
     * chat; of a compacted one, those from the head its context stores, opened by a message that
     * holds what it compacted.
     */
    readonly getMessages: (
      where: ContextChatWhere,
    ) => Effect.Effect<ReadonlyArray<ContextMessage | Message>, ChatNotFoundError>
    /**
     * The cut of the context of the chat `where` names, whatever its size, for its caller to
     * store: the summary of the messages its split drops, of those that remain when it drops
     * none, with the context's new head; none for a chat with no message. It writes nothing; a
     * summary that fails is the assistant's failure.
     */
    readonly summarise: (
      where: ContextChatWhere,
    ) => Effect.Effect<Option.Option<ChatContext>, ChatAssistantError | ChatNotFoundError>
  }
>()('@app-template/application/core/chat/use-cases/reply-to-message/ChatContextBuilder', {
  make: Effect.gen(function* () {
    const chats = yield* ChatRepository
    const messages = yield* MessageRepository
    const assistant = yield* ChatAssistant
    const meter = yield* UserLlmUsageMeter
    const chatContextTokensLimit = yield* ChatContextTokensLimit

    const getMessages = Effect.fn('ChatContextBuilder.getMessages')(function* (
      where: ContextChatWhere,
    ) {
      return yield* Effect.die(['todo', where, chats, messages])
    })

    const summarise = Effect.fn('ChatContextBuilder.summarise')(function* (
      where: ContextChatWhere,
    ) {
      return yield* Effect.die([
        'todo',
        where,
        chats,
        messages,
        assistant,
        meter,
        chatContextTokensLimit,
      ])
    })

    return { getMessages, summarise }
  }),
}) {
  static readonly layerNoDeps = Layer.effect(this, this.make)
  static readonly layer = this.layerNoDeps.pipe(
    Layer.provide([ChatRepository.layer, MessageRepository.layer, UserLlmUsageMeter.layer]),
  )
}
