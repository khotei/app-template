import { Array as Arr, Context, Effect, Layer, Match, Schema } from 'effect'

import {
  ApiClient,
  type ApiError,
  ChatNotFoundError,
  type IdentityUnknownError,
  LlmUsageGlobalBudgetReachedError,
  LlmUsageLimitReachedError,
  RunActiveError,
  RunLimitReachedError,
} from '@app-template/ui-kernel/api-client'

import type { ChatId } from '#chat/domain/chat/chat.util'
import { AssistantMessage, type Message, UserMessage } from '#chat/domain/message/message.model'
import type { MessageId, MessageText } from '#chat/domain/message/message.util'
import type { RunStatus } from '#chat/domain/run/run.model'

/** A question a limit refused, in a new chat or in one there is. */
export const AskLimitError = Schema.Union([
  LlmUsageGlobalBudgetReachedError,
  LlmUsageLimitReachedError,
  RunLimitReachedError,
])
export type AskLimitError = typeof AskLimitError.Type

/** A question not taken in a chat there is. */
export const AskRefusedError = Schema.Union([AskLimitError, ChatNotFoundError, RunActiveError])
export type AskRefusedError = typeof AskRefusedError.Type

const toUserMessage = ({
  id,
  run,
  text,
}: {
  readonly id: MessageId
  readonly run: { readonly status: RunStatus }
  readonly text: string
}) => new UserMessage({ id, runStatus: run.status, text })

/** What the api keeps of the user's chats; a call that fails ends in the client's own error. */
export class ChatRepository extends Context.Service<
  ChatRepository,
  {
    /** Makes a chat of its first question and answers the chat's id. */
    readonly create: (ask: {
      readonly text: MessageText
    }) => Effect.Effect<ChatId, ApiError | AskLimitError | IdentityUnknownError>
    /** Asks in a chat and answers the question as the api took it, its Run queued. */
    readonly askMessage: (ask: {
      readonly chatId: ChatId
      readonly text: MessageText
    }) => Effect.Effect<UserMessage, ApiError | AskRefusedError | IdentityUnknownError>
    /** The chat's messages, oldest first. */
    readonly listMessages: (where: {
      readonly chatId: ChatId
    }) => Effect.Effect<ReadonlyArray<Message>, ApiError | ChatNotFoundError | IdentityUnknownError>
  }
>()('@app-template/apps/ui/application/core/chat/infra/ChatRepository', {
  make: Effect.gen(function* () {
    const { chats } = yield* ApiClient

    return {
      askMessage: Effect.fn('ChatRepository.askMessage')(
        ({ chatId, text }) => chats.askMessage({ params: { chatId }, payload: { text } }),
        Effect.map((message) => toUserMessage(message)),
      ),
      create: Effect.fn('ChatRepository.create')(
        ({ text }) => chats.create({ payload: { message: { text } } }),
        Effect.map(({ id }) => id),
      ),
      listMessages: Effect.fn('ChatRepository.listMessages')(
        ({ chatId }) => chats.listMessages({ params: { chatId } }),
        Effect.map((messages) =>
          Arr.map(messages, (message) =>
            Match.value(message).pipe(
              Match.discriminatorsExhaustive('author')({
                assistant: ({ id, text }) => new AssistantMessage({ id, text }),
                user: (asked) => toUserMessage(asked),
              }),
            ),
          ),
        ),
      ),
    }
  }),
}) {
  static readonly layer = Layer.effect(this, this.make)
}
