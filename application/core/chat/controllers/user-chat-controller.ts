import { Context, Effect, Layer, type Types } from 'effect'

import type {
  LlmUsageGlobalBudgetReachedError,
  LlmUsageLimitReachedError,
} from '@app-template/application/usage/domain'
import { EntityOrder } from '@app-template/kernel/data'

import { ChatFactory } from '#chat/domain/chat/chat-factory'
import { Chat, type ChatNotFoundError, type ChatTitle } from '#chat/domain/chat/chat.model'
import type { Message, MessageNotFoundError, UserMessage } from '#chat/domain/message/message.model'
import type { RunLimitReachedError } from '#chat/domain/run-limit/run-limit.model'
import type {
  Run,
  RunActiveError,
  RunNotFoundError,
  RunNotRetryableError,
} from '#chat/domain/run/run.model'
import { ChatRepository } from '#chat/infra/data/chat.repository'
import { MessageRepository } from '#chat/infra/data/message.repository'
import { RunRepository } from '#chat/infra/data/run.repository'
import { AskMessageUseCase } from '#chat/use-cases/ask-message.use-case'
import { RetryMessageUseCase } from '#chat/use-cases/retry-message.use-case'

/** A new chat's owner. */
export type UserChatFields = Types.Simplify<Pick<Chat, 'userId'>>

/** The user whose chats a read lists. */
export type UserChatsWhere = Types.Simplify<Pick<Chat, 'userId'>>

/** A chat by its id, of the user `userId` names, so none reaches another's. */
export type UserChatWhere = Types.Simplify<Pick<Chat, 'id' | 'userId'>>

/** A message by its id in its chat, of the user `userId` names. */
export type UserMessageWhere = Types.Simplify<Pick<Message, 'chatId' | 'id' | 'userId'>>

/** A Run by its id in its chat, of the user `userId` names. */
export type UserRunWhere = Types.Simplify<Pick<Run, 'chatId' | 'id' | 'userId'>>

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
    readonly createChat: (fields: UserChatFields) => Effect.Effect<Chat>
    /** The user's chats, the newest created first. */
    readonly listChats: (where: UserChatsWhere) => Effect.Effect<ReadonlyArray<Chat>>
    readonly getChat: (where: UserChatWhere) => Effect.Effect<Chat, ChatNotFoundError>
    /** Sets the title of the user's chat, and nothing else of it. */
    readonly renameChat: (
      where: UserChatWhere,
      title: ChatTitle,
    ) => Effect.Effect<Chat, ChatNotFoundError>
    /** Removes the user's chat with its messages and Runs. */
    readonly deleteChat: (where: UserChatWhere) => Effect.Effect<void, ChatNotFoundError>
    /**
     * The messages of the user's chat, in creation order; the chat is read first, so another
     * user's chat fails with `ChatNotFoundError` where the messages' read alone would answer an
     * empty list.
     */
    readonly listMessages: (
      where: UserChatWhere,
    ) => Effect.Effect<ReadonlyArray<Message>, ChatNotFoundError>
    readonly getMessage: (where: UserMessageWhere) => Effect.Effect<Message, MessageNotFoundError>
    readonly getRun: (where: UserRunWhere) => Effect.Effect<Run, RunNotFoundError>
    /** The user's ask in their chat; a chat missing or another user's fails before any limit. */
    readonly askMessage: (
      where: UserChatWhere,
      text: string,
    ) => Effect.Effect<UserMessage, AskLimitError | ChatNotFoundError | RunActiveError>
    /** The user's retry of their chat; a chat missing or another user's fails before any limit. */
    readonly retryMessage: (
      where: UserChatWhere,
    ) => Effect.Effect<Run, AskLimitError | ChatNotFoundError | RunNotRetryableError>
  }
>()('@app-template/application/core/chat/controllers/UserChatController', {
  make: Effect.gen(function* () {
    const chats = yield* ChatRepository
    const messages = yield* MessageRepository
    const runs = yield* RunRepository
    const asks = yield* AskMessageUseCase
    const retries = yield* RetryMessageUseCase

    const createChat = Effect.fn('UserChatController.createChat')(function* ({
      userId,
    }: UserChatFields) {
      return yield* chats.insert({ userId })
    })

    const listChats = Effect.fn('UserChatController.listChats')(function* ({
      userId,
    }: UserChatsWhere) {
      return yield* chats.selectMany({ userId }, { orderBy: EntityOrder.newestFirst })
    })

    const getChat = Effect.fn('UserChatController.getChat')(function* ({
      id,
      userId,
    }: UserChatWhere) {
      return yield* chats.getOne({ id, userId })
    })

    const renameChat = Effect.fn('UserChatController.renameChat')(function* (
      { id, userId }: UserChatWhere,
      title: ChatTitle,
    ) {
      const chat = yield* chats.getOne({ id, userId })
      const renamed = ChatFactory.title(title)
      const { updatedAt } = yield* chats.update(renamed, { id: chat.id, userId })
      return new Chat({ ...chat, ...renamed, updatedAt })
    })

    const deleteChat = Effect.fn('UserChatController.deleteChat')(function* ({
      id,
      userId,
    }: UserChatWhere) {
      const chat = yield* chats.getOne({ id, userId })

      yield* chats.delete({ id: chat.id, userId })
    })

    const listMessages = Effect.fn('UserChatController.listMessages')(function* ({
      id,
      userId,
    }: UserChatWhere) {
      const chat = yield* chats.getOne({ id, userId })
      return yield* messages.selectMany(
        { chatId: chat.id, userId },
        { orderBy: EntityOrder.inCreationOrder },
      )
    })

    const getMessage = Effect.fn('UserChatController.getMessage')(function* ({
      chatId,
      id,
      userId,
    }: UserMessageWhere) {
      return yield* messages.getOne({ chatId, id, userId })
    })

    const getRun = Effect.fn('UserChatController.getRun')(function* ({
      chatId,
      id,
      userId,
    }: UserRunWhere) {
      return yield* runs.getOne({ chatId, id, userId })
    })

    const askMessage = Effect.fn('UserChatController.askMessage')(function* (
      { id, userId }: UserChatWhere,
      text: string,
    ) {
      const chat = yield* chats.getOne({ id, userId })
      return yield* asks.ask({ chatId: chat.id, userId }, text)
    })

    const retryMessage = Effect.fn('UserChatController.retryMessage')(function* ({
      id,
      userId,
    }: UserChatWhere) {
      const chat = yield* chats.getOne({ id, userId })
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
