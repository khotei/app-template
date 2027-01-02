import { Schema } from 'effect'
import { HttpApiEndpoint, HttpApiGroup, HttpApiSchema } from 'effect/http-api'

import {
  type AskLimitError,
  ChatId,
  ChatNotFoundError,
  MessageId,
  MessageNotFoundError,
  RunActiveError,
  RunFinishedError,
  RunId,
  RunLimitReachedError,
  RunNotFoundError,
  RunNotRetryableError,
} from '@app-template/domain/chat'
import {
  LlmUsageGlobalBudgetReachedError,
  LlmUsageLimitReachedError,
} from '@app-template/domain/usage'

import {
  ApiChat,
  ApiChatPage,
  ApiChatTitle,
  ApiMessage,
  ApiMessagePage,
  ApiRun,
  ApiUserMessage,
  ApiUserMessageFields,
} from '#rest/chat/chat-api.model'

const chatPath = { chatId: ChatId }

/** The refusals of the limits on an ask, which a create, an ask and a retry answer alike. */
export const askLimitErrors = [
  LlmUsageLimitReachedError,
  LlmUsageGlobalBudgetReachedError,
  RunLimitReachedError,
] as const satisfies ReadonlyArray<Schema.Schema<AskLimitError>>

export class ChatHttp extends HttpApiGroup.make('chats').add(
  HttpApiEndpoint.post('create', '/chats', {
    error: askLimitErrors,
    payload: Schema.Struct({
      message: ApiUserMessageFields,
      title: Schema.optionalKey(ApiChatTitle),
    }),
    success: ApiChat.pipe(HttpApiSchema.status(201)),
  }),
  HttpApiEndpoint.get('list', '/chats', {
    query: { cursor: Schema.optionalKey(ChatId) },
    success: ApiChatPage,
  }),
  HttpApiEndpoint.get('get', '/chats/:chatId', {
    error: ChatNotFoundError,
    params: chatPath,
    success: ApiChat,
  }),
  HttpApiEndpoint.patch('rename', '/chats/:chatId', {
    error: ChatNotFoundError,
    params: chatPath,
    payload: Schema.Struct({ title: ApiChatTitle }),
    success: ApiChat,
  }),
  HttpApiEndpoint.delete('delete', '/chats/:chatId', {
    error: ChatNotFoundError,
    params: chatPath,
  }),
  HttpApiEndpoint.get('listMessages', '/chats/:chatId/messages', {
    error: ChatNotFoundError,
    params: chatPath,
    query: { cursor: Schema.optionalKey(MessageId) },
    success: ApiMessagePage,
  }),
  HttpApiEndpoint.post('askMessage', '/chats/:chatId/messages', {
    error: [ChatNotFoundError, RunActiveError, ...askLimitErrors],
    params: chatPath,
    payload: ApiUserMessageFields,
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
  HttpApiEndpoint.post('cancelRun', '/chats/:chatId/runs/:runId/cancel', {
    error: [RunNotFoundError, RunFinishedError],
    params: { ...chatPath, runId: RunId },
    success: ApiRun,
  }),
) {}
