import { Context, Effect, Layer, Option } from 'effect'

import type {
  LlmUsageGlobalBudgetReachedError,
  LlmUsageLimitReachedError,
} from '@app-template/application/usage/domain'
import type { UserId } from '@app-template/application/user/domain'
import { Where } from '@app-template/kernel/data'
import { SchemaRowCodec } from '@app-template/packages/schema'

import { Chat, type ChatNotFoundError, type ChatTitle } from '#chat/domain/chat/chat.model'
import type { ChatId } from '#chat/domain/chat/chat.util'
import type { Message, MessageNotFoundError, UserMessage } from '#chat/domain/message/message.model'
import type { MessageId } from '#chat/domain/message/message.util'
import type { RunLimitReachedError } from '#chat/domain/run-limit/run-limit.model'
import {
  type Run,
  type RunActiveError,
  RunNotFoundError,
  type RunNotRetryableError,
} from '#chat/domain/run/run.model'
import type { RunId } from '#chat/domain/run/run.util'
import { ChatRowMapper } from '#chat/infra/data/chat-row.mapper'
import { ChatRepository } from '#chat/infra/data/chat.repository'
import { MessageRowMapper } from '#chat/infra/data/message-row.mapper'
import { MessageRepository } from '#chat/infra/data/message.repository'
import { RunRowMapper } from '#chat/infra/data/run-row.mapper'
import { RunRepository } from '#chat/infra/data/run.repository'
import { AskMessageUseCase } from '#chat/use-cases/ask-message.use-case'
import { ChatRead } from '#chat/use-cases/chat-read'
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
      const { row, set } = yield* SchemaRowCodec.makeInsert(Chat)({ userId })

      yield* chats.insert(row)
      return new Chat(set)
    })

    const listChats = Effect.fn('UserChatController.listChats')(function* (userId: UserId) {
      const rows = yield* chats.selectMany(Where.encode({ userId }))
      return yield* ChatRowMapper.toChats(rows)
    })

    const getChat = Effect.fn('UserChatController.getChat')(function* (
      userId: UserId,
      chatId: ChatId,
    ) {
      return yield* ChatRead.getChat(chats, { id: chatId, userId })
    })

    const renameChat = Effect.fn('UserChatController.renameChat')(function* (
      userId: UserId,
      chatId: ChatId,
      title: ChatTitle,
    ) {
      const chat = yield* ChatRead.getChat(chats, { id: chatId, userId })
      const { row, set } = yield* SchemaRowCodec.makeUpdate(Chat)({
        id: chat.id,
        title: Option.some(title),
      })

      yield* chats.update(row, Where.encode({ id: chat.id, userId }))
      return new Chat({ ...chat, ...set })
    })

    const deleteChat = Effect.fn('UserChatController.deleteChat')(function* (
      userId: UserId,
      chatId: ChatId,
    ) {
      const chat = yield* ChatRead.getChat(chats, { id: chatId, userId })

      yield* chats.delete(Where.encode({ id: chat.id, userId }))
    })

    const listMessages = Effect.fn('UserChatController.listMessages')(function* (
      userId: UserId,
      chatId: ChatId,
    ) {
      const chat = yield* ChatRead.getChat(chats, { id: chatId, userId })
      const rows = yield* messages.selectMany(Where.encode({ chatId: chat.id, userId }))
      return yield* MessageRowMapper.toMessages(rows)
    })

    const getMessage = Effect.fn('UserChatController.getMessage')(function* (
      userId: UserId,
      chatId: ChatId,
      messageId: MessageId,
    ) {
      return yield* ChatRead.getMessage(messages, { chatId, id: messageId, userId })
    })

    const getRun = Effect.fn('UserChatController.getRun')(function* (
      userId: UserId,
      chatId: ChatId,
      runId: RunId,
    ) {
      const row = yield* runs.selectOne(Where.encode({ chatId, id: runId, userId }))
      const found = yield* RunRowMapper.toRun(row)
      return yield* Effect.fromOption(found, () => new RunNotFoundError({ where: { id: runId } }))
    })

    const askMessage = Effect.fn('UserChatController.askMessage')(function* (
      userId: UserId,
      chatId: ChatId,
      text: string,
    ) {
      const chat = yield* ChatRead.getChat(chats, { id: chatId, userId })
      return yield* asks.ask({ chatId: chat.id, userId }, text)
    })

    const retryMessage = Effect.fn('UserChatController.retryMessage')(function* (
      userId: UserId,
      chatId: ChatId,
    ) {
      const chat = yield* ChatRead.getChat(chats, { id: chatId, userId })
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
