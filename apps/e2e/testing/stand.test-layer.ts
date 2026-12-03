import { Array as Arr, ConfigProvider, Effect, Layer } from 'effect'

import { ApiServerTest, layerApiClient, StrangerApiClient } from '@app-template/api/testing'
import { AssistantReply, ChatAssistant, ChatTitle } from '@app-template/application/chat'
import { chatQueues } from '@app-template/application/chat/testing'
import { AwsTest } from '@app-template/kernel/aws/testing/e2e'
import { MinimumLogLevelFromConfig } from '@app-template/kernel/config'
import { layerQueueUrlsTest } from '@app-template/packages/aws/testing/e2e'
import { PgClientTest } from '@app-template/packages/db/testing/e2e'
import { WorkerTest } from '@app-template/worker/testing'

/** The apps' settings beside `AwsTest`'s, which is asked first, as `.env.example` has them. */
const StandConfig = ConfigProvider.layerAdd(
  ConfigProvider.fromUnknown({
    NODE_ENV: 'test',
    LOG_LEVEL: 'Warn',
    LLM_CHAT_CONTEXT_TOKENS_LIMIT: 1_000_000,
  }),
)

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

/** The chat's queues, of the test's own, each URL in the settings the apps read it from. */
const ChatQueuesTest = layerQueueUrlsTest(Arr.map(chatQueues, ({ queue }) => queue.name))

/** Fresh, so the apps share no layer with the test but the database's client and the SDK's. */
const Apps = Layer.merge(ApiServerTest, WorkerTest).pipe(
  Layer.provide(ChatAssistantTest),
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
export const StandTest = Browsers.pipe(
  Layer.provideMerge(Apps),
  Layer.provide(StandConfig),
  Layer.provide(ChatQueuesTest),
  Layer.provideMerge([PgClientTest, AwsTest]),
)
