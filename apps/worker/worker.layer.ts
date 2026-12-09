import { SQSService } from '@effect-aws/client-sqs'
import { Effect, Layer, References } from 'effect'
import { FetchHttpClient } from 'effect/http'

import { ChatAssistant, ReplyChatService, TitleChatService } from '@app-template/application/chat'
import { AppQueueHandlers } from '@app-template/application/queue-handlers'
import { AppEnv, logLevel } from '@app-template/kernel/config'
import { DatabaseClient } from '@app-template/kernel/data'
import { AnthropicClientFromConfig } from '@app-template/kernel/llm'
import {
  MessageQueue,
  type QueueMessageClass,
  type QueueMessageConsumer,
} from '@app-template/packages/aws/queue'

/**
 * The services the worker's handlers read, over Postgres's repositories and the transaction,
 * leaving open the database's client and the assistant.
 */
export const WorkerServices = Layer.mergeAll(ReplyChatService.layer, TitleChatService.layer).pipe(
  Layer.provide(DatabaseClient.layer),
)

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

/** The services the app's queue handlers read. */
type WorkerQueueServices =
  typeof AppQueueHandlers extends ReadonlyMap<string, QueueMessageConsumer<infer R>> ? R : never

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
    Layer.provide(DatabaseClient.layerClientFromUrl(AppEnv.DATABASE_URL)),
  )

  /**
   * The worker as a process: the app's queue handlers (`AppQueueHandlers`) on every queue at once,
   * each at its URL in `QUEUE_URLS`, by long polls, as an event source hands a Lambda its batch,
   * over `layerProcess` built once, so the queues share one pool. The SQS client reads floci's
   * address, region and credentials from the environment itself. A program, not a layer: run in
   * the main fiber, a failed poll ends the process, where a layer's forked fiber would fail unseen.
   */
  static readonly pollProcess = Effect.gen(function* () {
    const queueUrls = yield* AppEnv.QUEUE_URLS
    return yield* MessageQueue.poll(AppQueueHandlers, { queueUrls, layer: WorkerApp.layerProcess })
  }).pipe(
    // WORKAROUND(no issue): floci's queue URLs are https and its endpoint http, so the client sends
    // to the endpoint, not the URL's host; it goes when floci's URLs name its endpoint.
    Effect.provide(SQSService.layer({ useQueueUrlAsEndpoint: false })),
  )

  /**
   * The worker on a Lambda's event source: the handler of `message` (`AppQueueHandlers`) on its
   * queue, `queue`, over `layer`, the host's `WorkerApp.layer` with its leaves provided, built
   * once per environment.
   */
  static readonly subscribe = <E, RIn, RQueue>(
    message: QueueMessageClass,
    options: Parameters<typeof MessageQueue.subscribe<WorkerQueueServices, E, RIn, RQueue>>[2],
  ) => MessageQueue.subscribe(AppQueueHandlers, message, options)
}
