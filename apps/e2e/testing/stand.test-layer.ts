import { PgClient } from '@effect/sql-pg'
import { ConfigProvider, Effect, Layer, Redacted } from 'effect'

import { ApiServerTest, layerApiClient, StrangerApiClient } from '@app-template/api/testing'
import { AssistantReply, ChatAssistant, ChatTitle } from '@app-template/application/chat'
import { QueueSenderOfStage, resources } from '@app-template/kernel/aws'
import { AwsTest, provisionWorker } from '@app-template/kernel/aws/testing/e2e'
import { awsConfig, MinimumLogLevelFromConfig } from '@app-template/kernel/config'
import { LambdaClientTest } from '@app-template/packages/aws/testing/e2e'
import { PgClientTest } from '@app-template/packages/db/testing/e2e'
import { WorkerProcess } from '@app-template/worker/testing'

// `Config.Port` refuses 0, so the worker cannot take an ephemeral port itself.
const findFreePort = Effect.sync(() => {
  const probe = Bun.listen({ hostname: 'localhost', port: 0, socket: { data() {} } })
  const { port } = probe
  probe.stop(true)
  return port
})

/**
 * The processes' environment beside `AwsTest`'s, which is asked first: the test's database, the
 * rest as `.env.example` has it.
 */
const buildConfigProvider = Effect.fnUntraced(function* (workerPort: number) {
  const { config } = yield* PgClient.PgClient
  const databaseUrl = yield* Effect.fromNullishOr(config.url)

  return ConfigProvider.fromUnknown({
    DATABASE_URL: Redacted.value(databaseUrl),
    WORKER_PORT: workerPort,
    NODE_ENV: 'test',
    LOG_LEVEL: 'Warn',
    LLM_CHAT_CONTEXT_TOKENS_LIMIT: 1_000_000,
  })
})

/** What the worker's assistant answers every reply and title in the stand. */
export const scriptedAnswers = {
  reply: new AssistantReply({
    text: 'The scripted assistant answering the whole reply at once.',
    usage: {
      model: 'claude-sonnet-5-5',
      promptTokens: 130,
      outputTokens: 5,
      cacheReadTokens: 100,
      cacheWriteTokens: 20,
    },
  }),
  title: ChatTitle.make('Scripted chat title'),
}

const ChatAssistantTest = Layer.mock(ChatAssistant, {
  reply: () => Effect.succeed(scriptedAnswers.reply),
  proposeTitle: () => Effect.succeed(scriptedAnswers.title),
})

/** Fresh, so the apps share no layer with the test but the database's client and the SDK's. */
const Apps = Layer.merge(ApiServerTest, WorkerProcess).pipe(
  Layer.provide([ChatAssistantTest, QueueSenderOfStage]),
  Layer.provide(MinimumLogLevelFromConfig),
  Layer.fresh,
)

/** Two browsers on the api: the user's `ApiClient` and a stranger's, each with its own cookies. */
const Browsers = Layer.mergeAll(layerApiClient(), StrangerApiClient.layer(''))

/**
 * The api and the worker in one runtime over the test's database and stage, the assistant scripted,
 * with an `ApiClient` and a stranger's on the api; `SqlClient` stays in context for what the test
 * reads behind the apps.
 */
export const StandTest = Layer.unwrap(
  Effect.gen(function* () {
    const workerPort = yield* findFreePort
    const { stage } = yield* awsConfig
    yield* provisionWorker(resources, {
      stage,
      proxyUrl: `http://host.docker.internal:${workerPort}/events`,
    })
    const provider = yield* buildConfigProvider(workerPort)

    return Browsers.pipe(Layer.provideMerge(Apps), Layer.provide(ConfigProvider.layerAdd(provider)))
  }).pipe(Effect.orDie),
).pipe(Layer.provideMerge([PgClientTest, AwsTest, LambdaClientTest]))
