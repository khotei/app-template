import { Array as Arr, Context, Effect, Layer, Option, type Types } from 'effect'

import { UserLlmUsageMeter } from '@app-template/application/usage'
import { LlmUsagePurpose } from '@app-template/application/usage/domain'

import { ChatAssistant, type ChatAssistantPurpose } from '#chat/adapters/chat-assistant.llm'
import { ChatContextTokenizer } from '#chat/domain/chat/chat-context-tokenizer'
import type { Chat, ChatContext, ChatNotFoundError } from '#chat/domain/chat.model'
import type { ContextMessage, Message } from '#chat/domain/message.model'
import { ChatContextTokensLimit } from '#chat/services/chat/chat-context-builder/chat-context-tokens-limit'
import { ChatStore } from '#chat/services/chat/chat-store.service'
import { MessageStore } from '#chat/services/message/message-store.service'

/** The assistant's failures, named through it, as a service imports no part of the kernel that calls out. */
type ChatAssistantError = Effect.Error<ReturnType<ChatAssistant['Service']['summarise']>>

/** The chat `chatId` names, of the user `userId` names, so none reads another's context. */
export type ContextChatWhere = Types.Simplify<Pick<Message, 'chatId'> & Pick<Chat, 'userId'>>

/** Reads a chat's context, what its reply sends the model, and summarises one for its cut. */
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
    ) => Effect.Effect<ReadonlyArray<Message | ContextMessage>, ChatNotFoundError>
    /**
     * The cut of the context of the chat `where` names, whatever its size, for its caller to
     * store: the summary of the messages its split drops, of those that remain when it drops
     * none, with the context's new head; none for a chat with no message. It writes nothing; a
     * summary that fails is the assistant's failure.
     */
    readonly summarise: (
      where: ContextChatWhere,
    ) => Effect.Effect<Option.Option<ChatContext>, ChatNotFoundError | ChatAssistantError>
  }
>()('@app-template/application/core/chat/services/chat/chat-context-builder/ChatContextBuilder', {
  make: Effect.gen(function* () {
    const chats = yield* ChatStore
    const messages = yield* MessageStore
    const assistant = yield* ChatAssistant
    const meter = yield* UserLlmUsageMeter
    const chatContextTokensLimit = yield* ChatContextTokensLimit

    // The messages a reply of `chat` sends: all of an uncompacted chat, those from its context's head.
    const getMessagesInContext = ({ id, context }: Chat) =>
      messages.getMany({
        chatId: id,
        ...Option.match(context, {
          onNone: () => ({}),
          onSome: ({ headMessageId }) => ({ id: { from: headMessageId } }),
        }),
      })

    const getMessages = Effect.fn('ChatContextBuilder.getMessages')(function* ({
      chatId,
      userId,
    }: ContextChatWhere) {
      const chat = yield* chats.getOne({ id: chatId, userId })
      const stored = yield* getMessagesInContext(chat)

      return ChatContextTokenizer.withContext(chat.context, stored)
    })

    const summarise = Effect.fn('ChatContextBuilder.summarise')(function* ({
      chatId,
      userId,
    }: ContextChatWhere) {
      const chat = yield* chats.getOne({ id: chatId, userId })
      const contextMessages = yield* getMessagesInContext(chat)
      const { dropped, remain } = ChatContextTokenizer.splitToCompact(
        contextMessages,
        chatContextTokensLimit,
      )
      if (!Arr.isReadonlyArrayNonEmpty(remain)) return Option.none()

      // Nothing dropped: what remains is summarised, so a cut asked for always returns one.
      const toSummarise = Arr.match(dropped, {
        onEmpty: () => remain,
        onNonEmpty: (messages) => messages,
      })
      // Opened by what the context held compacted, so the new summary carries it over.
      const compacted = yield* assistant
        .summarise(ChatContextTokenizer.withContext(chat.context, toSummarise))
        .pipe(
          meter.billTo({
            userId,
            purpose: LlmUsagePurpose.make('summary' satisfies ChatAssistantPurpose),
          }),
        )
      return Option.some({ compacted, headMessageId: Arr.headNonEmpty(remain).id })
    })

    return { getMessages, summarise }
  }),
}) {
  static readonly layerNoDeps = Layer.effect(this, this.make)
  static readonly layer = this.layerNoDeps.pipe(
    Layer.provide([ChatStore.layer, MessageStore.layer, UserLlmUsageMeter.layer]),
  )
}
