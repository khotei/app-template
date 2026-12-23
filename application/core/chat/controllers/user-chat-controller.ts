import { Context, Effect, Layer, Option } from 'effect'

import type {
  LlmUsageGlobalBudgetReachedError,
  LlmUsageLimitReachedError,
} from '@app-template/application/usage/domain'
import type { UserId } from '@app-template/application/user/domain'
import { EntityOrder } from '@app-template/kernel/data'

import { Chat, type ChatNotFoundError, type ChatTitle } from '#chat/domain/chat/chat.model'
import type { ChatId } from '#chat/domain/chat/chat.util'
import type { Message, MessageNotFoundError, UserMessage } from '#chat/domain/message/message.model'
import type { MessageId } from '#chat/domain/message/message.util'
import type { RunLimitReachedError } from '#chat/domain/run-limit/run-limit.model'
import type {
  Run,
  RunActiveError,
  RunNotFoundError,
  RunNotRetryableError,
} from '#chat/domain/run/run.model'
import type { RunId } from '#chat/domain/run/run.util'
import { ChatRepository } from '#chat/infra/data/chat.repository'
import { MessageRepository } from '#chat/infra/data/message.repository'
import { RunRepository } from '#chat/infra/data/run.repository'
import { AskMessageUseCase } from '#chat/use-cases/ask-message.use-case'
import { RetryMessageUseCase } from '#chat/use-cases/retry-message.use-case'

/** The limits on an ask, each a refusal of a new Run. */
type AskLimitError =
  LlmUsageGlobalBudgetReachedError | LlmUsageLimitReachedError | RunLimitReachedError

/**
 * A user's chats, their messages and Runs, as their owner sees them: another user's chat, message
 * or Run is not found.
 */
export class UserChatController extends Context.Service<
  UserChatController,
  {
    /** A new untitled chat of the user. */
    readonly createChat: (userId: UserId) => Effect.Effect<Chat>
    /** The user's chats, the newest created first. */
    readonly listChats: (userId: UserId) => Effect.Effect<ReadonlyArray<Chat>>
    readonly getChat: (userId: UserId, chatId: ChatId) => Effect.Effect<Chat, ChatNotFoundError>
    /** Sets the title of the user's chat, and nothing else of it. */
    readonly renameChat: (
      userId: UserId,
      chatId: ChatId,
      title: ChatTitle,
    ) => Effect.Effect<Chat, ChatNotFoundError>
    /** Removes the user's chat with its messages and Runs. */
    readonly deleteChat: (userId: UserId, chatId: ChatId) => Effect.Effect<void, ChatNotFoundError>
    /**
     * The messages of the user's chat, in creation order; the chat is read first, so another
     * user's chat fails with `ChatNotFoundError` where the messages' read alone would answer an
     * empty list.
     */
    readonly listMessages: (
      userId: UserId,
      chatId: ChatId,
    ) => Effect.Effect<ReadonlyArray<Message>, ChatNotFoundError>
    readonly getMessage: (
      userId: UserId,
      chatId: ChatId,
      messageId: MessageId,
    ) => Effect.Effect<Message, MessageNotFoundError>
    readonly getRun: (
      userId: UserId,
      chatId: ChatId,
      runId: RunId,
    ) => Effect.Effect<Run, RunNotFoundError>
    /** The user's ask in their chat; a chat missing or another user's fails before any limit. */
    readonly askMessage: (
      userId: UserId,
      chatId: ChatId,
      text: string,
    ) => Effect.Effect<UserMessage, AskLimitError | ChatNotFoundError | RunActiveError>
    /** The user's retry of their chat; a chat missing or another user's fails before any limit. */
    readonly retryMessage: (
      userId: UserId,
      chatId: ChatId,
    ) => Effect.Effect<Run, AskLimitError | ChatNotFoundError | RunNotRetryableError>
  }
>()('@app-template/application/core/chat/controllers/UserChatController', {
  make: Effect.gen(function* () {
    const chats = yield* ChatRepository
    const messages = yield* MessageRepository
    const runs = yield* RunRepository
    const asks = yield* AskMessageUseCase
    const retries = yield* RetryMessageUseCase

    const createChat = Effect.fn('UserChatController.createChat')(function* (userId: UserId) {
      return yield* chats.insert({ userId })
    })

    const listChats = Effect.fn('UserChatController.listChats')(function* (userId: UserId) {
      return yield* chats.selectMany({ userId }, { orderBy: EntityOrder.newestFirst })
    })

    const getChat = Effect.fn('UserChatController.getChat')(function* (
      userId: UserId,
      chatId: ChatId,
    ) {
      return yield* chats.getOne({ id: chatId, userId })
    })

    const renameChat = Effect.fn('UserChatController.renameChat')(function* (
      userId: UserId,
      chatId: ChatId,
      title: ChatTitle,
    ) {
      const chat = yield* chats.getOne({ id: chatId, userId })
      const renamed = { title: Option.some(title) }
      const { updatedAt } = yield* chats.update(renamed, { id: chat.id, userId })
      return new Chat({ ...chat, ...renamed, updatedAt })
    })

    const deleteChat = Effect.fn('UserChatController.deleteChat')(function* (
      userId: UserId,
      chatId: ChatId,
    ) {
      const chat = yield* chats.getOne({ id: chatId, userId })

      yield* chats.delete({ id: chat.id, userId })
    })

    const listMessages = Effect.fn('UserChatController.listMessages')(function* (
      userId: UserId,
      chatId: ChatId,
    ) {
      const chat = yield* chats.getOne({ id: chatId, userId })
      return yield* messages.selectMany(
        { chatId: chat.id, userId },
        { orderBy: EntityOrder.inCreationOrder },
      )
    })

    const getMessage = Effect.fn('UserChatController.getMessage')(function* (
      userId: UserId,
      chatId: ChatId,
      messageId: MessageId,
    ) {
      return yield* messages.getOne({ chatId, id: messageId, userId })
    })

    const getRun = Effect.fn('UserChatController.getRun')(function* (
      userId: UserId,
      chatId: ChatId,
      runId: RunId,
    ) {
      return yield* runs.getOne({ chatId, id: runId, userId })
    })

    const askMessage = Effect.fn('UserChatController.askMessage')(function* (
      userId: UserId,
      chatId: ChatId,
      text: string,
    ) {
      const chat = yield* chats.getOne({ id: chatId, userId })
      return yield* asks.ask({ chatId: chat.id, userId }, text)
    })

    const retryMessage = Effect.fn('UserChatController.retryMessage')(function* (
      userId: UserId,
      chatId: ChatId,
    ) {
      const chat = yield* chats.getOne({ id: chatId, userId })
      return yield* retries.retry({ id: chat.id, userId })
    })

    return {
      askMessage,
      createChat,
      deleteChat,
      getChat,
      getMessage,
      getRun,
      listChats,
      listMessages,
      renameChat,
      retryMessage,
    }
  }),
}) {
  static readonly layerNoDeps = Layer.effect(this, this.make)
  static readonly layer = this.layerNoDeps.pipe(
    Layer.provide([
      AskMessageUseCase.layerWithLimits,
      RetryMessageUseCase.layerWithLimits,
      ChatRepository.layer,
      MessageRepository.layer,
      RunRepository.layer,
    ]),
  )
}
