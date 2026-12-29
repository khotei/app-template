import { Context, DateTime, Effect, Layer, Option, type Types } from 'effect'

import { EntityOrder } from '@app-template/kernel/data'

import { ChatFactory } from '#chat/domain/chat/chat-factory'
import type { Chat, ChatNotFoundError, ChatTitle } from '#chat/domain/chat/chat.model'
import type { Message, MessageNotFoundError, UserMessage } from '#chat/domain/message/message.model'
import type { AskLimitError } from '#chat/domain/run-limit/run-limit.model'
import { RunReading } from '#chat/domain/run/run-reading'
import type {
  CancelledRun,
  Run,
  RunActiveError,
  RunFinishedError,
  RunNotFoundError,
  RunNotRetryableError,
} from '#chat/domain/run/run.model'
import { ChatRepository } from '#chat/infra/data/chat.repository'
import { MessageRepository } from '#chat/infra/data/message.repository'
import { RunRepository } from '#chat/infra/data/run.repository'
import { AskMessageUseCase } from '#chat/use-cases/ask-message.use-case'
import { CancelRunUseCase } from '#chat/use-cases/cancel-run.use-case'
import { CreateChatUseCase } from '#chat/use-cases/create-chat.use-case'
import { RetryMessageUseCase } from '#chat/use-cases/retry-message.use-case'

/** A new chat's owner, and the title they gave it, if any. */
export type UserChatFields = Types.Simplify<Pick<Chat, 'title' | 'userId'>>

/** The user whose chats a read lists. */
export type UserChatsWhere = Types.Simplify<Pick<Chat, 'userId'>>

/** A chat by its id, of the user `userId` names, so none reaches another's. */
export type UserChatWhere = Types.Simplify<Pick<Chat, 'id' | 'userId'>>

/** A message by its id in its chat, of the user `userId` names. */
export type UserMessageWhere = Types.Simplify<Pick<Message, 'chatId' | 'id' | 'userId'>>

/** A Run by its id in its chat, of the user `userId` names. */
export type UserRunWhere = Types.Simplify<Pick<Run, 'chatId' | 'id' | 'userId'>>

/**
 * A user's chats, their messages and Runs, as their owner sees them: another user's chat, message
 * or Run is not found, and an overdue Run reads failed.
 */
export class UserChatController extends Context.Service<
  UserChatController,
  {
    /** A new chat of the user, `text` its first message, whose Run it is returned with. */
    readonly createChat: (
      fields: UserChatFields,
      text: string,
    ) => Effect.Effect<Chat, AskLimitError>
    /** The user's chats, the newest created first. */
    readonly listChats: (where: UserChatsWhere) => Effect.Effect<ReadonlyArray<Chat>>
    readonly getChat: (where: UserChatWhere) => Effect.Effect<Chat, ChatNotFoundError>
    /** Sets the title of the user's chat, read right before the write that stores it whole. */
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
    /** The user's Cancel of a Run; one already ended, an overdue one included, is refused. */
    readonly cancelRun: (
      where: UserRunWhere,
    ) => Effect.Effect<CancelledRun, RunFinishedError | RunNotFoundError>
  }
>()('@app-template/application/core/chat/controllers/UserChatController', {
  make: Effect.gen(function* () {
    const chats = yield* ChatRepository
    const messages = yield* MessageRepository
    const runs = yield* RunRepository
    const creations = yield* CreateChatUseCase
    const asks = yield* AskMessageUseCase
    const retries = yield* RetryMessageUseCase
    const cancels = yield* CancelRunUseCase

    const createChat = Effect.fn('UserChatController.createChat')(function* (
      fields: UserChatFields,
      text: string,
    ) {
      return yield* creations.create(fields, text)
    })

    const listChats = Effect.fn('UserChatController.listChats')(function* ({
      userId,
    }: UserChatsWhere) {
      const found = yield* chats.select({ userId }, { orderBy: EntityOrder.latest })
      const now = yield* DateTime.now
      return yield* Effect.forEach(found, (chat) => RunReading.buildChat(chat, now), {
        concurrency: 1,
      })
    })

    const getChat = Effect.fn('UserChatController.getChat')(function* ({
      id,
      userId,
    }: UserChatWhere) {
      const chat = yield* chats.getOne({ id, userId })
      const now = yield* DateTime.now
      return yield* RunReading.buildChat(chat, now)
    })

    const renameChat = Effect.fn('UserChatController.renameChat')(function* (
      { id, userId }: UserChatWhere,
      title: ChatTitle,
    ) {
      const chat = yield* chats.getOne({ id, userId })
      const renamed = yield* ChatFactory.buildChat({ ...chat, title: Option.some(title) })
      const stored = yield* chats.update(renamed)
      const now = yield* DateTime.now
      return yield* RunReading.buildChat(stored, now)
    })

    const deleteChat = Effect.fn('UserChatController.deleteChat')(function* ({
      id,
      userId,
    }: UserChatWhere) {
      const chat = yield* chats.getOne({ id, userId })

      yield* chats.delete(chat)
    })

    const listMessages = Effect.fn('UserChatController.listMessages')(function* ({
      id,
      userId,
    }: UserChatWhere) {
      const chat = yield* chats.getOne({ id, userId })
      const found = yield* messages.select(
        { chatId: chat.id, userId },
        { orderBy: EntityOrder.earliest },
      )
      const now = yield* DateTime.now
      return yield* Effect.forEach(found, (message) => RunReading.buildMessage(message, now), {
        concurrency: 1,
      })
    })

    const getMessage = Effect.fn('UserChatController.getMessage')(function* ({
      chatId,
      id,
      userId,
    }: UserMessageWhere) {
      const message = yield* messages.getOne({ chatId, id, userId })
      const now = yield* DateTime.now
      return yield* RunReading.buildMessage(message, now)
    })

    const getRun = Effect.fn('UserChatController.getRun')(function* ({
      chatId,
      id,
      userId,
    }: UserRunWhere) {
      const run = yield* runs.getOne({ chatId, id, userId })
      const now = yield* DateTime.now
      return RunReading.buildRun(run, now)
    })

    const askMessage = Effect.fn('UserChatController.askMessage')(function* (
      { id, userId }: UserChatWhere,
      text: string,
    ) {
      return yield* asks.ask({ id, userId }, text)
    })

    const retryMessage = Effect.fn('UserChatController.retryMessage')(function* ({
      id,
      userId,
    }: UserChatWhere) {
      return yield* retries.retry({ id, userId })
    })

    const cancelRun = Effect.fn('UserChatController.cancelRun')(function* ({
      chatId,
      id,
      userId,
    }: UserRunWhere) {
      return yield* cancels.cancel({ chatId, id, userId })
    })

    return {
      askMessage,
      cancelRun,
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
      CreateChatUseCase.layer,
      AskMessageUseCase.layer,
      RetryMessageUseCase.layer,
      CancelRunUseCase.layer,
      ChatRepository.layer,
      MessageRepository.layer,
      RunRepository.layer,
    ]),
  )
}
