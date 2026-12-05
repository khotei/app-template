import { Layer } from 'effect'

import {
  ChatAssistant,
  ChatInitializedQueue,
  MessageRetriedQueue,
  ReplyChatService,
  TitleChatService,
  UserMessageCreatedQueue,
} from '@app-template/application/chat'
import type { resources } from '@app-template/kernel/aws'
import { Db } from '@app-template/kernel/data'
import { AnthropicClientFromConfig } from '@app-template/kernel/llm'
import { QueueWorker } from '@app-template/packages/aws/queue'

import { ChatInitializedHandler } from '#worker/chat/handlers/chat-initialized.handler'
import { MessageRetriedHandler } from '#worker/chat/handlers/message-retried.handler'
import { UserMessageCreatedHandler } from '#worker/chat/handlers/user-message-created.handler'

/** The services the worker's handlers read, leaving open the database's client and the assistant. */
export const WorkerServices = Layer.mergeAll(ReplyChatService.layer, TitleChatService.layer)

type Inventory = typeof resources.queues

/**
 * Each queue's `QueueWorker`, by the queue's key in the inventory, over the services `WorkerServices`
 * gives: a queue with none, or a handler reading another service, fails typecheck.
 */
export const queueWorkers: {
  readonly [K in keyof Inventory]: QueueWorker<
    Inventory[K]['name'],
    Layer.Success<typeof WorkerServices>
  >
} = {
  userMessageCreated: QueueWorker.make(UserMessageCreatedQueue, {
    UserMessageCreated: { replyToMessage: UserMessageCreatedHandler.handle },
  }),
  messageRetried: QueueWorker.make(MessageRetriedQueue, {
    MessageRetried: { replyToMessage: MessageRetriedHandler.handle },
  }),
  chatInitialized: QueueWorker.make(ChatInitializedQueue, {
    ChatInitialized: { titleChat: ChatInitializedHandler.handle },
  }),
}

/**
 * The services of the worker's handlers, which bring Postgres's repositories and the transaction,
 * leaving the leaves to its root: the database's client and the assistant.
 */
export const WorkerApp = WorkerServices.pipe(Layer.provide(Db.layer))

/** The assistant the worker's jobs ask, over Anthropic's client its key builds. */
export const WorkerAssistant = ChatAssistant.layer.pipe(Layer.provide(AnthropicClientFromConfig))
