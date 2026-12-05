import { Layer } from 'effect'

import { ChatAssistant, ReplyChatService, TitleChatService } from '@app-template/application/chat'
import { Db } from '@app-template/kernel/data'
import { AnthropicClientFromConfig } from '@app-template/kernel/llm'

export { WorkerHandlers, type WorkerQueueName } from '#worker/worker.handler'

/** The services the worker's handlers read, leaving open the database's client and the assistant. */
export const WorkerServices = Layer.mergeAll(ReplyChatService.layer, TitleChatService.layer)

/**
 * The services of the worker's handlers, which bring Postgres's repositories and the transaction,
 * leaving the leaves to its root: the database's client and the assistant.
 */
export const WorkerApp = WorkerServices.pipe(Layer.provide(Db.layer))

/** The assistant the worker's jobs ask, over Anthropic's client its key builds. */
export const WorkerAssistant = ChatAssistant.layer.pipe(Layer.provide(AnthropicClientFromConfig))
