import { Effect, Layer, References } from 'effect'
import { FetchHttpClient } from 'effect/http'

import {
  ChatAssistant,
  ChatService,
  ContextChatService,
  MessageService,
  ReplyChatService,
  RunService,
  TitleChatService,
} from '@app-template/application/chat'
import { AppQueueMessages } from '@app-template/application/queues/messages'
import { AppEnv, logLevel } from '@app-template/kernel/config'
import {
  ChatRepository,
  DatabaseClient,
  MessageRepository,
  RunRepository,
} from '@app-template/kernel/data'
import { AnthropicClientFromConfig } from '@app-template/kernel/llm'
import { MessageQueue, Queue } from '@app-template/packages/aws/queue'
import { Transaction } from '@app-template/packages/db'

import { AppQueueHandlers } from '#worker/queues/queue-handlers'

/**
 * The services the worker's handlers read, each by its `layerNoDeps`, leaving open the leaves
 * they reach outside through: the repositories, the transaction and the assistant.
 */
export const WorkerServicesLayer = Layer.mergeAll(
  ReplyChatService.layerNoDeps,
  TitleChatService.layerNoDeps,
).pipe(
  Layer.provide(ContextChatService.layerNoDeps),
  Layer.provide([ChatService.layerNoDeps, MessageService.layerNoDeps, RunService.layerNoDeps]),
)

/**
 * The leaves in Postgres the worker's services reach: the repositories and the transaction,
 * leaving open the database's client, which differs by host. The assistant, which the e2e
 * doubles, is `WorkerApp.layer`'s.
 */
export const WorkerLeavesLayer = Layer.mergeAll(
  ChatRepository.layer,
  MessageRepository.layer,
  RunRepository.layer,
  Transaction.layer,
).pipe(Layer.provide(DatabaseClient.layer))

/**
 * The worker's layers, the one every host builds on and the process's, and the process's run. A
 * Lambda's layer and receive are its entry's.
 */
export class WorkerApp {
  /**
   * The worker's services over their leaves and their assistant, with the log level `LOG_LEVEL`
   * names, which the handlers' runs read, as each runs in its consumer's fiber; each reads its
   * settings from the
   * environment as it is built. It leaves open the database's client, whose pool a Lambda opens
   * per invocation.
   */
  static readonly layer = Layer.mergeAll(
    WorkerServicesLayer.pipe(
      Layer.provide(WorkerLeavesLayer),
      Layer.provide(
        // The assistant the worker's jobs ask, over Anthropic's client with the key of
        // `ANTHROPIC_API_KEY`, read as it is built. The title's model must accept
        // `thinking: { type: 'disabled' }`, which Sonnet 5.5 rejects (`docs/knowledge/ai.md`).
        //
        // WORKAROUND(no issue): its `HttpClient` is the runtime's `fetch`, on Lambda's Node as on
        // Bun. Node's `fetch` cuts an answer at 300 s, which a reply fits for now; undici's client
        // waits longer, but fails every call under Bun ("dispatcher.request is not a function"),
        // where a process and a Lambda's init at the plan run. It goes, for undici's client on the
        // Lambda, when that client runs under Bun.
        ChatAssistant.layer({
          replyModel: 'claude-sonnet-5-5',
          titleModel: 'claude-haiku-5-5',
        }).pipe(Layer.provide(AnthropicClientFromConfig), Layer.provide(FetchHttpClient.layer)),
      ),
    ),
    Layer.effect(References.MinimumLogLevel, logLevel),
  )

  /** `layer` in a process: one pool for its life, on the URL the stack writes (`AppEnv`). */
  static readonly layerProcess = WorkerApp.layer.pipe(
    Layer.provide(DatabaseClient.layerClientFromUrl(AppEnv.DATABASE_URL)),
  )

  /**
   * The worker as a process: every queue of `AppQueueMessages` at once, each at its URL in
   * `QUEUE_URLS`, by long polls, as an event source hands a Lambda its batch, each by its group's
   * handlers (`AppQueueHandlers`) over `layerProcess` built once, so the queues share one pool. The
   * SQS client reads floci's address, region and credentials from the environment itself. A
   * program, not a layer: run in the main fiber, a failed poll ends the process, where a layer's
   * forked fiber would fail unseen.
   */
  static readonly pollProcess = Effect.gen(function* () {
    const queueUrls = yield* AppEnv.QUEUE_URLS
    return yield* MessageQueue.poll(AppQueueMessages, queueUrls)
  }).pipe(
    // `layerProcess` twice, built once: under the handlers, and to the poll for its log level.
    Effect.provide([
      Layer.mergeAll(...AppQueueHandlers).pipe(Layer.provide(WorkerApp.layerProcess)),
      WorkerApp.layerProcess,
      Queue.layerClient,
    ]),
  )

  /**
   * The worker on a Lambda's event source: the consumer of `message`'s queue, from its group's
   * handlers alone (`AppQueueHandlers`), on its queue, `queue`, over `layer`, the host's
   * `WorkerApp.layer` with its database client provided, built once per environment. Here, not in
   * the Lambda's entry, which may not import the handlers.
   */
  static readonly subscribe = MessageQueue.subscriber(AppQueueMessages, AppQueueHandlers)
}
