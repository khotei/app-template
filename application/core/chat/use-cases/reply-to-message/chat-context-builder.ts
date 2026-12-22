import { Array as Arr, Context, Effect, Layer, Option, type Types } from 'effect'

import { UserLlmUsageMeter } from '@app-template/application/usage'
import { LlmUsagePurpose } from '@app-template/application/usage/domain'
import { Where } from '@app-template/kernel/data'

import { ChatContextTokenizer } from '#chat/domain/chat-context/chat-context-tokenizer'
import type { ChatContext } from '#chat/domain/chat-context/chat-context.model'
import type { Chat, ChatNotFoundError } from '#chat/domain/chat/chat.model'
import type { ContextMessage, Message } from '#chat/domain/message/message.model'
import { ChatAssistant, type ChatAssistantPurpose } from '#chat/infra/adapters/chat-assistant.llm'
import { ChatRepository } from '#chat/infra/data/chat.repository'
import { MessageRowMapper } from '#chat/infra/data/message-row.mapper'
import { MessageRepository } from '#chat/infra/data/message.repository'
import { ChatRead } from '#chat/use-cases/chat-read'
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

    /** The messages a reply of `chat` sends: all of an uncut chat, those from its context's head. */
    const getMessagesInContext = ({ context, id, userId }: Chat) =>
      messages
        .selectMany(
          Where.encode({
            chatId: id,
            userId,
            ...Option.match(context, {
              onNone: () => ({}),
              onSome: ({ headMessageId }) => ({ id: { from: headMessageId } }),
            }),
          }),
        )
        .pipe(Effect.flatMap((rows) => MessageRowMapper.toMessages(rows)))

    const getMessages = Effect.fn('ChatContextBuilder.getMessages')(function* ({
      chatId,
      userId,
    }: ContextChatWhere) {
      const chat = yield* ChatRead.getChat(chats, { id: chatId, userId })
      const stored = yield* getMessagesInContext(chat)

      return ChatContextTokenizer.buildWithContext(chat.context, stored)
    })

    const summarise = Effect.fn('ChatContextBuilder.summarise')(function* ({
      chatId,
      userId,
    }: ContextChatWhere) {
      const chat = yield* ChatRead.getChat(chats, { id: chatId, userId })
      const contextMessages = yield* getMessagesInContext(chat)
      const { remain, summarised } = ChatContextTokenizer.splitToSummarise(
        contextMessages,
        chatContextTokensLimit,
      )
      if (!Arr.isReadonlyArrayNonEmpty(remain)) return Option.none()

      // Opened by what the context held compacted, so the new summary carries it over.
      const compacted = yield* assistant
        .summarise(ChatContextTokenizer.buildWithContext(chat.context, summarised))
        .pipe(
          meter.billTo({
            purpose: LlmUsagePurpose.make('summary' satisfies ChatAssistantPurpose),
            userId,
          }),
        )
      return Option.some({ compacted, headMessageId: Arr.headNonEmpty(remain).id })
    })

    return { getMessages, summarise }
  }),
}) {
  static readonly layerNoDeps = Layer.effect(this, this.make)
  static readonly layer = this.layerNoDeps.pipe(
    Layer.provide([ChatRepository.layer, MessageRepository.layer, UserLlmUsageMeter.layer]),
  )
}
