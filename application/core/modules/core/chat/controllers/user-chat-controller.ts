import { Array as Arr, Context, Effect, Layer, Option, type Types, UndefinedOr } from 'effect'

import {
  type AskLimitError,
  type CancelledRun,
  type Chat,
  ChatFactory,
  type ChatNotFoundError,
  type ChatTitle,
  type Message,
  type MessageNotFoundError,
  type Run,
  type RunActiveError,
  type RunFinishedError,
  type RunNotFoundError,
  type RunNotRetryableError,
  type UserMessage,
} from '@app-template/domain/chat'

import { ChatRepository } from '#chat/infra/data/chat.repository'
import { MessageRepository } from '#chat/infra/data/message.repository'
import { RunRepository } from '#chat/infra/data/run.repository'
import { AskMessageUseCase } from '#chat/use-cases/ask-message.use-case'
import { CancelRunUseCase } from '#chat/use-cases/cancel-run.use-case'
import { CreateChatUseCase } from '#chat/use-cases/create-chat.use-case'
import { RetryMessageUseCase } from '#chat/use-cases/retry-message.use-case'
import { EntityOrder } from '#data'

/** The most chats a page holds: more than a tall screen shows, so a full page can be scrolled. */
const chatsPageSize = 50

/**
 * The most messages a page holds: fewer than of chats, as 50 messages of the greatest length may
 * pass the 6 MB a Lambda answers at most.
 */
const messagesPageSize = 30

/** The page of `size` that `found`, read one past it, holds, and the id the next page starts at. */
const cutPage = <A extends { readonly id: string }>(found: ReadonlyArray<A>, size: number) => {
  const [items, rest] = Arr.splitAt(found, size)
  return { items, nextCursor: Option.map(Arr.head(rest), ({ id }): A['id'] => id) }
}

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
 * or Run is not found.
 */
export class UserChatController extends Context.Service<
  UserChatController,
  {
    /** A new chat of the user, `text` its first message, whose Run it is returned with. */
    readonly createChat: (
      fields: UserChatFields,
      text: string,
    ) => Effect.Effect<Chat, AskLimitError>
    /**
     * A page of the user's chats, the newest first, from `cursor` on, that chat included, else from
     * the newest; `nextCursor` starts the next page, none after the last.
     */
    readonly listChats: (
      where: UserChatsWhere,
      cursor?: Chat['id'],
    ) => Effect.Effect<{
      readonly items: ReadonlyArray<Chat>
      readonly nextCursor: Option.Option<Chat['id']>
    }>
    readonly getChat: (where: UserChatWhere) => Effect.Effect<Chat, ChatNotFoundError>
    /** Sets the title of the user's chat, read right before the write that stores it whole. */
    readonly renameChat: (
      where: UserChatWhere,
      title: ChatTitle,
    ) => Effect.Effect<Chat, ChatNotFoundError>
    /** Removes the user's chat with its messages and Runs. */
    readonly deleteChat: (where: UserChatWhere) => Effect.Effect<void, ChatNotFoundError>
    /**
     * A page of the messages of the user's chat, the newest first, from `cursor` on, that message
     * included, else from the newest; `nextCursor` starts the next page, none after the last. The
     * chat is read first, so another user's chat fails with `ChatNotFoundError` where the messages'
     * read alone would answer an empty page.
     */
    readonly listMessages: (
      where: UserChatWhere,
      cursor: Message['id'] | undefined,
    ) => Effect.Effect<
      {
        readonly items: ReadonlyArray<Message>
        readonly nextCursor: Option.Option<Message['id']>
      },
      ChatNotFoundError
    >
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
    /** The user's Cancel of a Run; one that has already ended is refused. */
    readonly cancelRun: (
      where: UserRunWhere,
    ) => Effect.Effect<CancelledRun, RunFinishedError | RunNotFoundError>
  }
>()('@app-template/application/core/modules/core/chat/controllers/UserChatController', {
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

    const listChats = Effect.fn('UserChatController.listChats')(function* (
      { userId }: UserChatsWhere,
      cursor?: Chat['id'],
    ) {
      // One chat past the page: the next page starts at it, and with none there is no next page.
      const found = yield* chats.select(
        { userId, ...UndefinedOr.map(cursor, (to) => ({ id: { to } })) },
        { limit: chatsPageSize + 1, orderBy: EntityOrder.latestById },
      )
      return cutPage(found, chatsPageSize)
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
      const renamed = yield* ChatFactory.buildChat({ ...chat, title: Option.some(title) })
      return yield* chats.update(renamed)
    })

    const deleteChat = Effect.fn('UserChatController.deleteChat')(function* ({
      id,
      userId,
    }: UserChatWhere) {
      const chat = yield* chats.getOne({ id, userId })

      yield* chats.delete(chat)
    })

    const listMessages = Effect.fn('UserChatController.listMessages')(function* (
      { id, userId }: UserChatWhere,
      cursor: Message['id'] | undefined,
    ) {
      const chat = yield* chats.getOne({ id, userId })
      const found = yield* messages.select(
        { chatId: chat.id, userId, ...UndefinedOr.map(cursor, (to) => ({ id: { to } })) },
        { limit: messagesPageSize + 1, orderBy: EntityOrder.latestById },
      )
      return cutPage(found, messagesPageSize)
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
