import { Context, Effect, Layer, Option, type Types } from 'effect'
import type { SetRequired } from 'type-fest'

import {
  type LlmUsageLimitReachedError,
  UserLlmUsageLimiter,
} from '@app-template/application/usage'
import type { UserId } from '@app-template/application/user/model'

import type { Chat, ChatNotFoundError, ChatTitle } from '#chat/domain/chat.model'
import type { Message } from '#chat/domain/message.model'
import type { Run, RunActiveError, RunNotRetryableError } from '#chat/domain/run.model'
import { ChatAskDispatcher } from '#chat/services/chat-ask-dispatcher.service'
import { ChatStore, type ChatWhere } from '#chat/services/chat-store.service'

/** A chat by its id, of the user `userId` names, so none reaches another's. */
export type UserChatWhere = Types.Simplify<SetRequired<Pick<ChatWhere, 'id' | 'userId'>, 'userId'>>

/**
 * A user's chats, as their owner sees them: another user's chat is not found, and an ask past the
 * user's allowance is refused.
 */
export class UserChatFacade extends Context.Service<
  UserChatFacade,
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
  }
>()('@app-template/application/chat/services/UserChatFacade', {
  make: Effect.gen(function* () {
    const chats = yield* ChatStore
    const asks = yield* ChatAskDispatcher
    const usages = yield* UserLlmUsageLimiter

    // Each method passes the chat's key and its owner alone: a whole `Chat` given as `where` would
    // filter by each of its fields.
    const getOne = Effect.fn('UserChatFacade.getOne')((where: UserChatWhere) =>
      chats.getOne({ id: where.id, userId: where.userId }),
    )

    const rename = Effect.fn('UserChatFacade.rename')((where: UserChatWhere, title: ChatTitle) =>
      chats.update({ title: Option.some(title) }, { id: where.id, userId: where.userId }),
    )

    const remove = Effect.fn('UserChatFacade.delete')((where: UserChatWhere) =>
      chats.delete({ id: where.id, userId: where.userId }),
    )

    // The allowance is checked before any write, so a refused ask stores no message and no Run:
    // `ask` reads the chat, then checks; `retry` checks, then `ChatAskDispatcher.retry` reads the
    // chat, so a retry past the allowance is refused before a chat not found.
    const ask = Effect.fn('UserChatFacade.ask')(function* (where: UserChatWhere, text: string) {
      const chat = yield* getOne(where)
      yield* usages.ensureBelowAllowance(where.userId)

      return yield* asks.ask(chat, text)
    })

    const retry = Effect.fn('UserChatFacade.retry')(function* (where: UserChatWhere) {
      yield* usages.ensureBelowAllowance(where.userId)

      return yield* asks.retry(where)
    })

    return { create: chats.create, list: chats.list, getOne, rename, delete: remove, ask, retry }
  }),
}) {
  static readonly layerNoDeps = Layer.effect(this, this.make)
  static readonly layer = this.layerNoDeps.pipe(
    Layer.provide([ChatStore.layer, ChatAskDispatcher.layer, UserLlmUsageLimiter.layer]),
  )
}
