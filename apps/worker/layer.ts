import { Layer } from 'effect'

import {
  ChatAssistant,
  ChatEventQueue,
  ReplyChatService,
  TitleChatService,
} from '@app-template/application/chat'
import { Db } from '@app-template/kernel/data'
import { AnthropicClientFromConfig } from '@app-template/kernel/llm'
import { QueueWorker } from '@app-template/packages/aws/queue'

import { ChatInitializedHandler } from '#worker/chat/handlers/chat-initialized.handler'
import { MessageRetriedHandler } from '#worker/chat/handlers/message-retried.handler'
import { UserMessageCreatedHandler } from '#worker/chat/handlers/user-message-created.handler'

/** The services the worker's handlers read, leaving open the database's client and the assistant. */
export const WorkerServices = Layer.mergeAll(ReplyChatService.layer, TitleChatService.layer)

/**
 * The chat's events' `QueueWorker`, each event's handlers by its tag: an event with none, or a
 * handler typed for another event, fails typecheck.
 */
export const chatEventWorker = QueueWorker.make(ChatEventQueue, {
  UserMessageCreated: { replyToMessage: UserMessageCreatedHandler.handle },
  MessageRetried: { replyToMessage: MessageRetriedHandler.handle },
  ChatInitialized: { titleChat: ChatInitializedHandler.handle },
})

/**
 * The services of the worker's handlers, which bring Postgres's repositories and the transaction,
 * leaving the leaves to its root: the database's client and the assistant.
 */
export const WorkerApp = WorkerServices.pipe(Layer.provide(Db.layer))

/** The assistant the worker's jobs ask, over Anthropic's client its key builds. */
export const WorkerAssistant = ChatAssistant.layer.pipe(Layer.provide(AnthropicClientFromConfig))
