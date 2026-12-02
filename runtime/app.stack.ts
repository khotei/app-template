import * as AWS from '@alchemy.run/aws'
import * as Alchemy from 'alchemy'
import type { PlatformIdentity } from 'alchemy/Platform'
import { Stage } from 'alchemy/Stage'
import { ConfigProvider, Effect, Layer, Record } from 'effect'

import { type QueueName, ResourceName } from '@app-template/kernel/aws'
import { AlchemyStage, type StageKind } from '@app-template/kernel/config'

import ApiFunction from '#runtime/functions/api.function'
import WebFunction from '#runtime/functions/web.function'
import ChatInitializedWorker from '#runtime/functions/worker/chat-initialized.function'
import MessageRetriedWorker from '#runtime/functions/worker/message-retried.function'
import UserMessageCreatedWorker from '#runtime/functions/worker/user-message-created.function'
import { Database } from '#runtime/resources/database.resource'
import { Queues } from '#runtime/resources/queue.resource'
import { Attachments } from '#runtime/resources/s3.resource'

/**
 * The apps' settings, which an init binds to its Lambda. They win over the CLI's own environment,
 * where Alchemy sets `NODE_ENV=production` on itself.
 */
const AppConfig = ConfigProvider.layerAdd(
  ConfigProvider.fromUnknown({
    NODE_ENV: 'development',
    LOG_LEVEL: 'Info',
    // Any origin may call the api on floci; a stage on AWS names the web's domain.
    CORS_ORIGIN: '*',
    LLM_REPLY_MODEL: 'claude-sonnet-5-5',
    LLM_TITLE_MODEL: 'claude-haiku-5-5',
    LLM_CHAT_CONTEXT_TOKENS_LIMIT: 1_000_000,
  }),
  { asPrimary: true },
)

/**
 * Each queue's worker Lambda, by the queue's name, which the Lambda's id carries: a queue with
 * none, or with another queue's Lambda, fails typecheck.
 */
const WorkerFunctions = {
  'user-message-created': UserMessageCreatedWorker,
  'message-retried': MessageRetriedWorker,
  'chat-initialized': ChatInitializedWorker,
} satisfies {
  readonly [Name in QueueName]: Effect.Effect<AWS.Lambda.Function, never, AWS.Providers> &
    PlatformIdentity<`${Name}-worker`>
}

/** Where a stage's state lives, by its kind: AWS's store, or this tree's `.alchemy/`. */
const stateByKind = {
  deploy: () => AWS.state(),
  dev: () => Alchemy.localState(),
} as const satisfies Record<StageKind, () => Layer.Any>

/**
 * The stage's state store. The stage's kind tells them apart, not dev mode: the CLI's `destroy`
 * and `drift` run a floci stage in live mode.
 */
const StateByStage = Layer.unwrap(
  Effect.gen(function* () {
    const stage = yield* Stage
    return stateByKind[AlchemyStage.buildKind(stage)]()
  }),
)

export default Alchemy.Stack(
  ResourceName.project,
  {
    providers: AWS.providers(),
    state: StateByStage,
  },
  Effect.gen(function* () {
    const queues = yield* Effect.all(Queues)
    const workers = yield* Effect.all(WorkerFunctions)
    const attachments = yield* Attachments
    const database = yield* Database
    const api = yield* ApiFunction
    const web = yield* WebFunction
    // The web's URL cannot reach the api the same way: a `WebFunction` has no `precreate`, so
    // Alchemy refuses the cycle on a deploy that creates or replaces both, as a fresh stage does.
    yield* web.bind`Env(${api})`({ env: { API_URL: api.url } })

    return {
      webUrl: web.url,
      apiUrl: api.url,
      queueUrls: Record.map(queues, (queue) => queue.queueUrl),
      workerFunctions: Record.map(workers, (worker) => worker.functionName),
      bucketName: attachments.bucketName,
      databaseEndpoint: database.cluster.endpoint,
    }
  }).pipe(Effect.provide(AppConfig)),
)
