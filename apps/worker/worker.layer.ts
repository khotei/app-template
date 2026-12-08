import { NodeHttpClient } from '@effect/platform-node'
import { Layer, References } from 'effect'

import {
  ChatAssistant,
  ChatEventQueue,
  ChatInitialized,
  MessageRetried,
  ReplyChatService,
  TitleChatService,
  UserMessageCreated,
} from '@app-template/application/chat'
import { logLevel } from '@app-template/kernel/config'
import { Db } from '@app-template/kernel/data'
import { AnthropicClientFromConfig } from '@app-template/kernel/llm'
import { QueueConsumer } from '@app-template/packages/aws/queue'

import { ChatInitializedHandler } from '#worker/chat/handlers/chat-initialized.handler'
import { MessageRetriedHandler } from '#worker/chat/handlers/message-retried.handler'
import { UserMessageCreatedHandler } from '#worker/chat/handlers/user-message-created.handler'

/**
 * The services the worker's handlers read, over Postgres's repositories and the transaction,
 * leaving open the database's client and the assistant.
 */
export const WorkerServices = Layer.mergeAll(ReplyChatService.layer, TitleChatService.layer).pipe(
  Layer.provide(Db.layer),
)

/**
 * The chat's events' `QueueConsumer`, one handler per event, keyed by the event's class: an event with
 * none, one the queue does not carry or one handled twice fails typecheck.
 */
export const chatEventConsumer = QueueConsumer.make(ChatEventQueue, [
  QueueConsumer.on(UserMessageCreated, UserMessageCreatedHandler.handle),
  QueueConsumer.on(MessageRetried, MessageRetriedHandler.handle),
  QueueConsumer.on(ChatInitialized, ChatInitializedHandler.handle),
])

/**
 * The assistant the worker's jobs ask, over Anthropic's client with the key of
 * `ANTHROPIC_API_KEY`, read as it is built. The title's model must accept
 * `thinking: { type: 'disabled' }`, which Sonnet 5.5 rejects (`docs/knowledge/ai.md`).
 */
const WorkerAssistant = ChatAssistant.layer({
  replyModel: 'claude-sonnet-5-5',
  titleModel: 'claude-haiku-5-5',
}).pipe(Layer.provide(AnthropicClientFromConfig))

/**
 * The assistant's `HttpClient` on Lambda's Node runtime: undici, which waits out a long answer
 * that Node's `fetch` cuts at 300 s, over the process's own dispatcher, so the layer owns nothing
 * to close: a Lambda's init also builds it at the plan, on Bun, whose undici agent has no
 * `destroy`. A process on Bun takes Bun's `fetch` instead: Bun's global dispatcher has no
 * `request`, so this client fails every call there (a probe: "dispatcher.request is not a
 * function").
 */
export const AssistantHttpClientNode = NodeHttpClient.layerUndiciNoDispatcher.pipe(
  Layer.provide(NodeHttpClient.dispatcherLayerGlobal),
)

/**
 * The worker's services over their assistant, with the log level `LOG_LEVEL` names, which the
 * handlers' runs read, as each runs in its consumer's fiber; each reads its settings from the
 * environment as it is built. It leaves to its root the database's client, whose pool a Lambda
 * opens per invocation, and the assistant's `HttpClient`, which differs by runtime.
 */
export const WorkerApp = Layer.mergeAll(
  WorkerServices.pipe(Layer.provide(WorkerAssistant)),
  Layer.effect(References.MinimumLogLevel, logLevel),
)
