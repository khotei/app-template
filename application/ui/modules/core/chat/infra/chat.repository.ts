import { Array as Arr, Context, DateTime, Effect, Layer, Schema } from 'effect'

import {
  askLimitErrors,
  ChatNotFoundError,
  LlmUsageGlobalBudgetReachedError,
  LlmUsageLimitReachedError,
  RunActiveError,
  RunLimitReachedError,
} from '@app-template/api/rest'
import type { ChatId } from '@app-template/domain/chat'

import { ApiClient, ApiCodec, ApiError, IdentityUnknownError } from '#api-client'
import { UiChat, UiChatPage } from '#chat/domain/chat/chat.model'
import { UiMessage, UiUserMessage } from '#chat/domain/message/message.model'
import type { MessageString } from '#chat/domain/message/message.util'

/** The api's own refusals of a chat's calls, which its readers take from here. */
export {
  ChatNotFoundError,
  LlmUsageGlobalBudgetReachedError,
  LlmUsageLimitReachedError,
  RunActiveError,
  RunLimitReachedError,
}

/** A question a limit refused, in a new chat or in one there is. */
const AskLimitError = Schema.Union(askLimitErrors)

/** A question not taken in a chat there is. */
export const AskRefusedError = Schema.Union([AskLimitError, ChatNotFoundError, RunActiveError])
export type AskRefusedError = typeof AskRefusedError.Type

export const CreateChatError = Schema.Union([ApiError, AskLimitError, IdentityUnknownError])
type CreateChatError = typeof CreateChatError.Type

export const AskMessageError = Schema.Union([ApiError, AskRefusedError, IdentityUnknownError])
type AskMessageError = typeof AskMessageError.Type

export const GetChatError = Schema.Union([ApiError, ChatNotFoundError, IdentityUnknownError])
export type GetChatError = typeof GetChatError.Type

export const ListChatsError = Schema.Union([ApiError, IdentityUnknownError])
export type ListChatsError = typeof ListChatsError.Type

export const ListMessagesError = Schema.Union([ApiError, ChatNotFoundError, IdentityUnknownError])
export type ListMessagesError = typeof ListMessagesError.Type

/** What the api keeps of the user's chats; a call that fails ends in the error of the api's client. */
export class ChatRepository extends Context.Service<
  ChatRepository,
  {
    /** Makes a chat of its first question and answers the chat's id. */
    readonly create: (ask: {
      readonly text: MessageString
    }) => Effect.Effect<ChatId, CreateChatError>
    /** Asks in a chat and answers the question as the api took it, its Run queued. */
    readonly askMessage: (ask: {
      readonly chatId: ChatId
      readonly text: MessageString
    }) => Effect.Effect<UiUserMessage, AskMessageError>
    readonly get: (where: { readonly id: ChatId }) => Effect.Effect<UiChat, GetChatError>
    /** The page that starts at `cursor`, the first where there is none. */
    readonly list: (where: {
      readonly cursor?: ChatId
    }) => Effect.Effect<UiChatPage, ListChatsError>
    /** The chat's messages, oldest first. */
    readonly listMessages: (where: {
      readonly chatId: ChatId
    }) => Effect.Effect<ReadonlyArray<UiMessage>, ListMessagesError>
  }
>()('@app-template/application/ui/modules/core/chat/infra/ChatRepository', {
  make: Effect.gen(function* () {
    const { chats } = yield* ApiClient
    const decodeChat = ApiCodec.decodeOne(UiChat)
    const decodeChatPage = ApiCodec.decodeOne(UiChatPage)

    return {
      askMessage: Effect.fn('ChatRepository.askMessage')(
        ({ chatId, text }) => chats.askMessage({ params: { chatId }, payload: { text } }),
        Effect.flatMap(ApiCodec.decodeOne(UiUserMessage)),
      ),
      create: Effect.fn('ChatRepository.create')(
        ({ text }) => chats.create({ payload: { message: { text } } }),
        Effect.map(({ id }) => id),
      ),
      get: Effect.fn('ChatRepository.get')(function* ({ id }) {
        const chat = yield* chats.get({ params: { chatId: id } })
        const readAt = yield* DateTime.now

        return yield* decodeChat({ ...chat, readAt })
      }),
      list: Effect.fn('ChatRepository.list')(function* (where) {
        const { items, nextCursor } = yield* chats.list({ query: where })
        const readAt = yield* DateTime.now

        return yield* decodeChatPage({
          items: Arr.map(items, (chat) => ({ ...chat, readAt })),
          nextCursor,
        })
      }),
      listMessages: Effect.fn('ChatRepository.listMessages')(
        ({ chatId }) => chats.listMessages({ params: { chatId } }),
        Effect.flatMap(ApiCodec.decodeMany(UiMessage)),
      ),
    }
  }),
}) {
  static readonly layer = Layer.effect(this, this.make)
}
