import { Effect, Layer } from 'effect'
import { FetchHttpClient } from 'effect/http'

import { ChatAssistant } from '@app-template/application/chat'
import { AppEnv, MinimumLogLevelFromConfig } from '@app-template/kernel/config'
import { DatabaseClient } from '@app-template/kernel/data'
import { LlmClient } from '@app-template/kernel/llm'
import { AppQueues, AppQueueUrls } from '@app-template/queues'

/**
 * The workers' layers, the one every host builds on and the process's, and the queues' polls in a
 * process. A Lambda's layer and receive are its entry's.
 */
export class WorkersApp {
  /**
   * The platform the queues' handlers (`AppQueues`) leave open: the database's client over
   * the pool and the assistant over Anthropic's client, and the log level `LOG_LEVEL` names,
   * which the handlers' runs read, as each runs in its consumer's fiber; each reads its settings
   * from the environment as it is built. It leaves open the pool, which a Lambda opens per
   * invocation.
   */
  static readonly layer = Layer.mergeAll(
    /*
     * The assistant the queues' handlers ask, over Anthropic's client with the key of
     * `ANTHROPIC_API_KEY`, read as it is built, which is metered: each request is handed to the
     * recorder its caller provides, the chat's usage meter in the handlers. The title's model
     * must accept `thinking: { type: 'disabled' }`, which Sonnet 5.5 rejects
     * (`docs/knowledge/ai.md`).
     *
     * WORKAROUND(no issue): its `HttpClient` is the runtime's `fetch`, on Lambda's Node as on
     * Bun. Node's `fetch` cuts an answer silent for 300 s, which a streamed one seldom is; undici's
     * client waits longer, but fails every call under Bun ("dispatcher.request is not a function"),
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
   * Every queue of `AppQueues` polled in a process, all at once, each by its handler at its URL in
   * `AppQueueUrls`, as an event source hands each queue's Lambda its batch. The process's entry
   * runs it over `layerProcess` built once, so the queues share one pool, and over the settings the
   * stack writes; the e2e over its own.
   */
  static readonly pollQueues = Effect.gen(function* () {
    const urls = yield* AppQueueUrls
    return yield* Effect.forEach(
      // By `map`, not `handled`: `map` takes only a list whose every queue has its handler.
      AppQueues.map((handled) => handled),
      (handled) => handled.poll(urls[handled.queue.queueName]),
      { concurrency: 'unbounded', discard: true },
    )
  })
}
