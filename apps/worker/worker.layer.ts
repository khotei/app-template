import { SQSService } from '@effect-aws/client-sqs'
import { Effect, Layer, References } from 'effect'
import { FetchHttpClient } from 'effect/http'

import {
  ChatAssistant,
  ChatEventQueue,
  ChatInitialized,
  MessageRetried,
  ReplyChatService,
  TitleChatService,
  UserMessageCreated,
} from '@app-template/application/chat'
import { AppEnv, logLevel } from '@app-template/kernel/config'
import { DatabaseClient } from '@app-template/kernel/data'
import { AnthropicClientFromConfig } from '@app-template/kernel/llm'
import { QueueConsumer, QueueReceiver } from '@app-template/packages/aws/queue'

import { ChatInitializedHandler } from '#worker/chat/handlers/chat-initialized.handler'
import { MessageRetriedHandler } from '#worker/chat/handlers/message-retried.handler'
import { UserMessageCreatedHandler } from '#worker/chat/handlers/user-message-created.handler'

/**
 * The services the worker's handlers read, over Postgres's repositories and the transaction,
 * leaving open the database's client and the assistant.
 */
export const WorkerServices = Layer.mergeAll(ReplyChatService.layer, TitleChatService.layer).pipe(
  Layer.provide(DatabaseClient.layer),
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
 *
 * WORKAROUND(no issue): its `HttpClient` is the runtime's `fetch`, on Lambda's Node as on Bun.
 * Node's `fetch` cuts an answer at 300 s, which a reply fits for now; undici's client waits
 * longer, but fails every call under Bun ("dispatcher.request is not a function"), where a process
 * and a Lambda's init at the plan run. It goes, for undici's client on the Lambda, when that
 * client runs under Bun.
 */
const WorkerAssistant = ChatAssistant.layer({
  replyModel: 'claude-sonnet-5-5',
  titleModel: 'claude-haiku-5-5',
}).pipe(Layer.provide(AnthropicClientFromConfig), Layer.provide(FetchHttpClient.layer))

/**
 * The worker's layers, the one every host builds on and the process's, and the process's run. A
 * Lambda's layer and receive are its entry's.
 */
export class WorkerApp {
  /**
   * The worker's services over their assistant, with the log level `LOG_LEVEL` names, which the
   * handlers' runs read, as each runs in its consumer's fiber; each reads its settings from the
   * environment as it is built. It leaves open the database's client, whose pool a Lambda opens
   * per invocation.
   */
  static readonly layer = Layer.mergeAll(
    WorkerServices.pipe(Layer.provide(WorkerAssistant)),
    Layer.effect(References.MinimumLogLevel, logLevel),
  )

  /** `layer` in a process: one pool for its life, on the URL the stack writes (`AppEnv`). */
  static readonly layerProcess = WorkerApp.layer.pipe(
    Layer.provide(DatabaseClient.layerClientFromUrl(AppEnv.DATABASE_URL.config)),
  )

  /**
   * The worker as a process: its handlers over `layerProcess` on each batch of the chat's events'
   * queue at `CHAT_EVENTS_QUEUE_URL`, received by long polls, as an event source hands a Lambda its
   * batch. The SQS client reads floci's address, region and credentials from the environment
   * itself. A program, not a layer: run in the main fiber, a failed poll ends the process, where a
   * layer's forked fiber would fail unseen.
   */
  static readonly pollProcess = Effect.gen(function* () {
    const queueUrl = yield* AppEnv.CHAT_EVENTS_QUEUE_URL.config
    const handler = yield* QueueConsumer.toHandler(chatEventConsumer, WorkerApp.layerProcess)
    return yield* QueueReceiver.poll(queueUrl, handler)
  }).pipe(
    // WORKAROUND(no issue): floci's queue URLs are https and its endpoint http, so the client sends
    // to the endpoint, not the URL's host; it goes when floci's URLs name its endpoint.
    Effect.provide(SQSService.layer({ useQueueUrlAsEndpoint: false })),
  )
}
