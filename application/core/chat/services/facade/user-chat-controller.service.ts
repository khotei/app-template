import { Context, Effect, Layer, Option, type Types } from 'effect'

import { UserLlmUsageLimiter } from '@app-template/application/usage'
import type { LlmUsageLimitReachedError } from '@app-template/application/usage/domain'
import type { UserId } from '@app-template/application/user/domain'

import type { Chat, ChatNotFoundError, ChatTitle } from '#chat/domain/chat.model'
import type { Message, MessageNotFoundError } from '#chat/domain/message.model'
import type {
  Run,
  RunActiveError,
  RunNotFoundError,
  RunNotRetryableError,
} from '#chat/domain/run.model'
import { ChatAskDispatcher } from '#chat/services/chat/chat-ask-dispatcher.service'
import { ChatStore } from '#chat/services/chat/chat-store.service'
import { MessageStore } from '#chat/services/message/message-store.service'
import { RunStore } from '#chat/services/run/run-store.service'

/** A chat by its id, of the user `userId` names, so none reaches another's. */
export type UserChatWhere = Types.Simplify<Pick<Chat, 'id' | 'userId'>>

/** A message by its id in its chat, of the user `userId` names, so none reads another's. */
export type UserMessageWhere = Types.Simplify<Pick<Message, 'id' | 'chatId' | 'userId'>>

/** A Run by its id in its chat, of the user `userId` names, so none reads another's. */
export type UserRunWhere = Types.Simplify<Pick<Run, 'id' | 'chatId' | 'userId'>>

/**
 * A user's chats, their messages and Runs, as their owner sees them: another user's chat, message
 * or Run is not found, and an ask past the user's limit is refused.
 */
export class UserChatController extends Context.Service<
  UserChatController,
  {
    /** A new untitled chat of the user. */
    readonly create: (userId: UserId) => Effect.Effect<Chat>
    /** The user's chats, the newest created first. */
    readonly list: (userId: UserId) => Effect.Effect<ReadonlyArray<Chat>>
    readonly getOne: (where: UserChatWhere) => Effect.Effect<Chat, ChatNotFoundError>
    /** Sets the title of the user's chat `where` names, and nothing else of it. */
    readonly rename: (
      where: UserChatWhere,
      title: ChatTitle,
    ) => Effect.Effect<Chat, ChatNotFoundError>
    /** Removes the user's chat `where` names, with its messages and Runs. */
    readonly delete: (where: UserChatWhere) => Effect.Effect<void, ChatNotFoundError>
    /** Asks the user's chat `where` names for a reply to `text`, as `ChatAskDispatcher.ask` does. */
    readonly ask: (
      where: UserChatWhere,
      text: string,
    ) => Effect.Effect<Message, ChatNotFoundError | LlmUsageLimitReachedError | RunActiveError>
    /** Retries the failed newest Run of the user's chat `where` names, as `ChatAskDispatcher.retry` does. */
    readonly retry: (
      where: UserChatWhere,
    ) => Effect.Effect<Run, ChatNotFoundError | LlmUsageLimitReachedError | RunNotRetryableError>
    /** The messages of the user's chat `where` names, in creation order. */
    readonly getMessages: (
      where: Types.Simplify<Pick<UserMessageWhere, 'chatId' | 'userId'>>,
    ) => Effect.Effect<ReadonlyArray<Message>, ChatNotFoundError>
    readonly getMessage: (where: UserMessageWhere) => Effect.Effect<Message, MessageNotFoundError>
    /** The Run of the user's chat `where` names, by its id. */
    readonly getRun: (where: UserRunWhere) => Effect.Effect<Run, RunNotFoundError>
  }
>()('@app-template/application/core/chat/services/facade/UserChatController', {
  make: Effect.gen(function* () {
    const chats = yield* ChatStore
    const messages = yield* MessageStore
    const runs = yield* RunStore
    const asks = yield* ChatAskDispatcher
    const usages = yield* UserLlmUsageLimiter

    const create = Effect.fn('UserChatController.create')((userId: UserId) => chats.create(userId))

    const list = Effect.fn('UserChatController.list')((userId: UserId) => chats.list(userId))

    // Each method passes the record's key and its owner alone: a whole `Chat`, `Message` or `Run`
    // given as `where` would filter by each of its fields.
    const getOne = Effect.fn('UserChatController.getOne')((where: UserChatWhere) =>
      chats.getOne({ id: where.id, userId: where.userId }),
    )

    const rename = Effect.fn('UserChatController.rename')(
      (where: UserChatWhere, title: ChatTitle) =>
        chats.update({ title: Option.some(title) }, { id: where.id, userId: where.userId }),
    )

    const remove = Effect.fn('UserChatController.delete')((where: UserChatWhere) =>
      chats.delete({ id: where.id, userId: where.userId }),
    )

    // The limit is checked before any write, so a refused ask stores no message and no Run:
    // `ask` reads the chat, then checks; `retry` checks, then `ChatAskDispatcher.retry` reads the
    // chat, so a retry past the limit is refused before a chat not found.
    const ask = Effect.fn('UserChatController.ask')(function* (where: UserChatWhere, text: string) {
      const chat = yield* getOne(where)
      yield* usages.ensureBelowLimit(where.userId)
      return yield* asks.ask(chat, text)
    })

    const retry = Effect.fn('UserChatController.retry')(function* (where: UserChatWhere) {
      yield* usages.ensureBelowLimit(where.userId)
      return yield* asks.retry(where)
    })

    // The chat is read first so that another user's chat fails with `ChatNotFoundError`, where the
    // messages' read alone would answer an empty list.
    const getMessages = Effect.fn('UserChatController.getMessages')(function* ({
      chatId,
      userId,
    }: Types.Simplify<Pick<UserMessageWhere, 'chatId' | 'userId'>>) {
      yield* chats.getOne({ id: chatId, userId })
      return yield* messages.getMany({ chatId, userId })
    })

    const getMessage = Effect.fn('UserChatController.getMessage')((where: UserMessageWhere) =>
      messages.getOne({ id: where.id, chatId: where.chatId, userId: where.userId }),
    )

    const getRun = Effect.fn('UserChatController.getRun')((where: UserRunWhere) =>
      runs.getOne({ id: where.id, chatId: where.chatId, userId: where.userId }),
    )

    return {
      create,
      list,
      getOne,
      rename,
      delete: remove,
      ask,
      retry,
      getMessages,
      getMessage,
      getRun,
    }
  }),
}) {
  static readonly layerNoDeps = Layer.effect(this, this.make)
  static readonly layer = this.layerNoDeps.pipe(
    Layer.provide([
      ChatStore.layer,
      MessageStore.layer,
      RunStore.layer,
      ChatAskDispatcher.layer,
      UserLlmUsageLimiter.layer,
    ]),
  )
}
