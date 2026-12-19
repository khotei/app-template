import { Effect, Layer } from 'effect'
import { FetchHttpClient } from 'effect/http'

import { ChatAssistant } from '@app-template/application/chat'
import { AppEnv, MinimumLogLevelFromConfig } from '@app-template/kernel/config'
import { DatabaseClient } from '@app-template/kernel/data'
import { LlmClient } from '@app-template/kernel/llm'
import { type AppQueue, AppQueueUrls } from '@app-template/queues'

/** A queue of `AppQueues` with its handler, as `AppQueues.map` gives each. */
interface WorkersHandled<A, E, R> {
  readonly queue: AppQueue
  readonly poll: (url: string) => Effect.Effect<A, E, R>
}

/**
 * The workers' layers, the one every host builds on and the process's, and a queue's poll in a
 * process. A Lambda's layer and receive are its entry's.
 */
export class WorkersApp {
  /**
   * The platform the workers' handlers (`AppQueues`) leave open: the database's client over
   * the pool and the assistant over Anthropic's client, and the log level `LOG_LEVEL` names,
   * which the handlers' runs read, as each runs in its consumer's fiber; each reads its settings
   * from the environment as it is built. It leaves open the pool, which a Lambda opens per
   * invocation.
   */
  static readonly layer = Layer.mergeAll(
    /*
     * The assistant the workers' handlers ask, over Anthropic's client with the key of
     * `ANTHROPIC_API_KEY`, read as it is built, which is metered: each request is handed to the
     * recorder its caller provides, the chat's usage meter in the handlers. The title's model
     * must accept `thinking: { type: 'disabled' }`, which Sonnet 5.5 rejects
     * (`docs/knowledge/ai.md`).
     *
     * WORKAROUND(no issue): its `HttpClient` is the runtime's `fetch`, on Lambda's Node as on
     * Bun. Node's `fetch` cuts an answer at 300 s, which a reply fits for now; undici's client
     * waits longer, but fails every call under Bun ("dispatcher.request is not a function"),
     * where a process and a Lambda's init at the plan run. It goes, for undici's client on the
     * Lambda, when that client runs under Bun.
     */
    ChatAssistant.layer({
      replyModel: 'claude-sonnet-5-5',
      titleModel: 'claude-haiku-5-5',
    }).pipe(Layer.provide(LlmClient.layerClientFromConfig), Layer.provide(FetchHttpClient.layer)),
    MinimumLogLevelFromConfig,
    DatabaseClient.layer,
  )

  /**
   * `layer` in a process: one pool for its life, on the URL the stack writes (`AppEnv`), kept in
   * the output, as the services' transaction opens on it.
   */
  static readonly layerProcess = WorkersApp.layer.pipe(
    Layer.provideMerge(DatabaseClient.layerClientFromUrl(AppEnv.config.DATABASE_URL)),
  )

  /**
   * The handler of `handled`'s queue polled in a process at its URL, which `AppQueueUrls` holds:
   * one queue's long poll, as an event source hands that queue's Lambda its batch. The process's
   * entry runs it for each queue of `AppQueues`, over `layerProcess` built once, so the
   * queues share one pool, and over the settings the stack writes; the e2e over its own.
   */
  static readonly pollProcess = Effect.fnUntraced(function* <A, E, R>(
    handled: WorkersHandled<A, E, R>,
  ) {
    const urls = yield* AppQueueUrls
    return yield* handled.poll(urls[handled.queue.queueName])
  })
}
