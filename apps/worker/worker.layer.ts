import { Effect, Layer, References } from 'effect'
import { FetchHttpClient } from 'effect/http'

import { ChatAssistant } from '@app-template/application/chat'
import { AppQueues } from '@app-template/application/queues'
import { LlmUsageService } from '@app-template/application/usage'
import { AppEnv, logLevel } from '@app-template/kernel/config'
import {
  ChatRepository,
  DatabaseClient,
  LlmUsageRepository,
  MessageRepository,
  RunRepository,
} from '@app-template/kernel/data'
import { LlmClient } from '@app-template/kernel/llm'
import { MessageQueue } from '@app-template/packages/aws/queue'
import { Transaction } from '@app-template/packages/db'

import { AppQueueHandlers } from '#worker/queues/app-queues-handlers'
import { LlmAttemptsLayer } from '#worker/usage/llm-attempts.layer'

/**
 * The leaves in Postgres the services of the worker's handler groups and its assistant's usages
 * reach: the repositories and the transaction, leaving open the database's client, which differs
 * by host. The assistant, which the e2e doubles, is `WorkerApp.layer`'s.
 */
export const WorkerLeavesLayer = Layer.mergeAll(
  ChatRepository.layer,
  LlmUsageRepository.layer,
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
   * The leaves the worker's handlers (`AppQueueHandlers`) leave open and their assistant,
   * with the log level `LOG_LEVEL` names, which the handlers' runs read, as each runs in its
   * consumer's fiber; each reads its settings from the environment as it is built. It leaves open
   * the database's client, whose pool a Lambda opens per invocation.
   *
   * The leaves are given to the assistant, which records each attempt's usage there, and kept in
   * the output, as the handlers read them too.
   */
  static readonly layer = Layer.mergeAll(
    // The assistant the worker's handlers ask, over Anthropic's client with the key of
    // `ANTHROPIC_API_KEY`, read as it is built, metered: each attempt is recorded as a usage, in
    // the leaves' repository. The title's model must accept `thinking: { type: 'disabled' }`,
    // which Sonnet 5.5 rejects (`docs/knowledge/ai.md`).
    //
    // WORKAROUND(no issue): its `HttpClient` is the runtime's `fetch`, on Lambda's Node as on
    // Bun. Node's `fetch` cuts an answer at 300 s, which a reply fits for now; undici's client
    // waits longer, but fails every call under Bun ("dispatcher.request is not a function"),
    // where a process and a Lambda's init at the plan run. It goes, for undici's client on the
    // Lambda, when that client runs under Bun.
    ChatAssistant.layer({
      replyModel: 'claude-sonnet-5-5',
      titleModel: 'claude-haiku-5-5',
    }).pipe(
      Layer.provide(LlmClient.layerClientMetered),
      Layer.provide([LlmClient.layerClientFromConfig, LlmAttemptsLayer]),
      Layer.provide([FetchHttpClient.layer, LlmUsageService.layerNoDeps]),
    ),
    Layer.effect(References.MinimumLogLevel, logLevel),
  ).pipe(Layer.provideMerge(WorkerLeavesLayer))

  /** `layer` in a process: one pool for its life, on the URL the stack writes (`AppEnv`). */
  static readonly layerProcess = WorkerApp.layer.pipe(
    Layer.provide(DatabaseClient.layerClientFromUrl(AppEnv.DATABASE_URL)),
  )

  /**
   * The worker as a process: every queue of `AppQueues` at once, each at its URL in
   * `QUEUE_URLS`, decoded by the list's names, by long polls, as an event source hands a Lambda
   * its batch, each by its handler (`AppQueueHandlers`) over `layerProcess` built once, so the
   * queues share one pool. The handlers' services are built inside the poll's context, where
   * `layerProcess` gives both their leaves and the poll's log level. The SQS client reads floci's
   * address, region and credentials from the environment itself. A program, not a layer: run in
   * the main fiber, a failed poll ends the process, where a layer's forked fiber would fail unseen.
   */
  static readonly pollProcess = Effect.gen(function* () {
    const queueUrls = yield* AppQueues.decodeUrls(AppEnv.QUEUE_URLS)
    return yield* AppQueueHandlers.poll(queueUrls)
  }).pipe(Effect.provide([WorkerApp.layerProcess, MessageQueue.layerClient]))
}
