import { Schema } from 'effect'
import { HttpApiEndpoint, HttpApiGroup, HttpApiSchema } from 'effect/http-api'

import {
  type AskLimitError,
  ChatId,
  ChatNotFoundError,
  ChatTitle,
  MessageId,
  MessageNotFoundError,
  RunActiveError,
  RunId,
  RunLimitReachedError,
  RunNotFoundError,
  RunNotRetryableError,
  UserMessage,
} from '@app-template/application/chat/domain'
import {
  LlmUsageGlobalBudgetReachedError,
  LlmUsageLimitReachedError,
} from '@app-template/application/usage/domain'

import { ApiChat, ApiMessage, ApiRun, ApiUserMessage } from '#rest-api/chat/chat-api.model'

const chatPath = { chatId: ChatId }

/** The refusals of the limits on an ask, which an ask and a retry answer alike. */
const askLimitErrors = [
  LlmUsageLimitReachedError,
  LlmUsageGlobalBudgetReachedError,
  RunLimitReachedError,
] as const satisfies ReadonlyArray<Schema.Schema<AskLimitError>>

export class ChatHttp extends HttpApiGroup.make('chats').add(
  HttpApiEndpoint.post('create', '/chats', { success: ApiChat.pipe(HttpApiSchema.status(201)) }),
  HttpApiEndpoint.get('list', '/chats', { success: Schema.Array(ApiChat) }),
  HttpApiEndpoint.get('get', '/chats/:chatId', {
    error: ChatNotFoundError,
    params: chatPath,
    success: ApiChat,
  }),
  HttpApiEndpoint.patch('rename', '/chats/:chatId', {
    error: ChatNotFoundError,
    params: chatPath,
    payload: Schema.Struct({ title: Schema.Trim.pipe(Schema.decodeTo(ChatTitle)) }),
    success: ApiChat,
  }),
  HttpApiEndpoint.delete('delete', '/chats/:chatId', {
    error: ChatNotFoundError,
    params: chatPath,
  }),
  HttpApiEndpoint.get('listMessages', '/chats/:chatId/messages', {
    error: ChatNotFoundError,
    params: chatPath,
    success: Schema.Array(ApiMessage),
  }),
  HttpApiEndpoint.post('askMessage', '/chats/:chatId/messages', {
    error: [ChatNotFoundError, RunActiveError, ...askLimitErrors],
    params: chatPath,
    payload: Schema.Struct({
      // In code points, as the published `maxLength` counts, not in UTF-16 units.
      text: UserMessage.fields.text.check(Schema.isMaxCodePoints(20_000)),
    }),
    success: ApiUserMessage.pipe(HttpApiSchema.status(202)),
  }),
  HttpApiEndpoint.post('retryMessage', '/chats/:chatId/runs', {
    error: [ChatNotFoundError, RunNotRetryableError, ...askLimitErrors],
    params: chatPath,
    success: ApiRun.pipe(HttpApiSchema.status(202)),
  }),
  HttpApiEndpoint.get('getMessage', '/chats/:chatId/messages/:messageId', {
    error: MessageNotFoundError,
    params: { ...chatPath, messageId: MessageId },
    success: ApiMessage,
  }),
  HttpApiEndpoint.get('getRun', '/chats/:chatId/runs/:runId', {
    error: RunNotFoundError,
    params: { ...chatPath, runId: RunId },
    success: ApiRun,
  }),
) {}
