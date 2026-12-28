import { Array as Arr, Context, Effect, Layer, Match } from 'effect'

import { ApiClient, type ApiError } from '@app-template/ui-kernel/api-client'
import { IdentityUnknownError } from '@app-template/ui/identity/domain'

import {
  type AskLimitError,
  type AskRefusedError,
  LlmUsageGlobalBudgetReachedError,
  LlmUsageLimitReachedError,
  RunLimitReachedError,
} from '#chat/domain/ask/ask.model'
import { ChatNotFoundError } from '#chat/domain/chat/chat.model'
import type { ChatId } from '#chat/domain/chat/chat.util'
import { AssistantMessage, type Message, UserMessage } from '#chat/domain/message/message.model'
import type { MessageId, MessageText } from '#chat/domain/message/message.util'
import { RunActiveError, type RunStatus } from '#chat/domain/run/run.model'

/** The api's refusals of a question in any chat, as the interface's own. */
const askRefusals = {
  IdentityUnknownError: () => new IdentityUnknownError(),
  LlmUsageGlobalBudgetReachedError: () => new LlmUsageGlobalBudgetReachedError(),
  LlmUsageLimitReachedError: () => new LlmUsageLimitReachedError(),
  RunLimitReachedError: () => new RunLimitReachedError(),
}

const toUserMessage = ({
  id,
  run,
  text,
}: {
  readonly id: MessageId
  readonly run: { readonly status: RunStatus }
  readonly text: string
}) => new UserMessage({ id, runStatus: run.status, text })

/** What the api keeps of the user's chats. */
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
        (asked, { chatId }) =>
          Effect.catchTags(asked, {
            ...askRefusals,
            ChatNotFoundError: () => new ChatNotFoundError({ id: chatId }),
            RunActiveError: () => new RunActiveError({ chatId }),
          }),
        Effect.map((message) => toUserMessage(message)),
      ),
      create: Effect.fn('ChatRepository.create')(
        ({ text }) => chats.create({ payload: { message: { text } } }),
        Effect.catchTags(askRefusals),
        Effect.map(({ id }) => id),
      ),
      listMessages: Effect.fn('ChatRepository.listMessages')(
        ({ chatId }) => chats.listMessages({ params: { chatId } }),
        (listed, { chatId }) =>
          Effect.catchTags(listed, {
            ChatNotFoundError: () => new ChatNotFoundError({ id: chatId }),
            IdentityUnknownError: askRefusals.IdentityUnknownError,
          }),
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
