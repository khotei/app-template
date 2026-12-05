import { Layer, type Redacted } from 'effect'

import {
  ChatAssistant,
  ChatEventQueue,
  ChatInitialized,
  MessageRetried,
  ReplyChatService,
  TitleChatService,
  UserMessageCreated,
} from '@app-template/application/chat'
import { Db } from '@app-template/kernel/data'
import { AnthropicClientFromConfig, layerAnthropicClient } from '@app-template/kernel/llm'
import { QueueWorker } from '@app-template/packages/aws/queue'

import { ChatInitializedHandler } from '#worker/chat/handlers/chat-initialized.handler'
import { MessageRetriedHandler } from '#worker/chat/handlers/message-retried.handler'
import { UserMessageCreatedHandler } from '#worker/chat/handlers/user-message-created.handler'

/** The services the worker's handlers read, leaving open the database's client and the assistant. */
export const WorkerServices = Layer.mergeAll(ReplyChatService.layer, TitleChatService.layer)

/**
 * The chat's events' `QueueWorker`, one handler per event, keyed by the event's class: an event with
 * none, one the queue does not carry or one handled twice fails typecheck.
 */
export const chatEventWorker = QueueWorker.make(ChatEventQueue, [
  QueueWorker.on(UserMessageCreated, UserMessageCreatedHandler.handle),
  QueueWorker.on(MessageRetried, MessageRetriedHandler.handle),
  QueueWorker.on(ChatInitialized, ChatInitializedHandler.handle),
])

/**
 * The services of the worker's handlers, which bring Postgres's repositories and the transaction,
 * leaving the leaves to its root: the database's client and the assistant.
 */
export const WorkerApp = WorkerServices.pipe(Layer.provide(Db.layer))

/**
 * The assistant the worker's jobs ask, leaving Anthropic's client open. The title's model must
 * accept `thinking: { type: 'disabled' }`, which Sonnet 5.5 rejects (`docs/knowledge/ai.md`).
 */
const ChatAssistantOfWorker = ChatAssistant.layer({
  replyModel: 'claude-sonnet-5-5',
  titleModel: 'claude-haiku-5-5',
})

/** The worker's assistant over Anthropic's client with `apiKey`, as a process's entry reads it. */
export const layerWorkerAssistant = (apiKey: Redacted.Redacted) =>
  ChatAssistantOfWorker.pipe(Layer.provide(layerAnthropicClient(apiKey)))

/** The worker's assistant with the key of `ANTHROPIC_API_KEY`, which a Lambda's init reads. */
export const WorkerAssistant = ChatAssistantOfWorker.pipe(Layer.provide(AnthropicClientFromConfig))
