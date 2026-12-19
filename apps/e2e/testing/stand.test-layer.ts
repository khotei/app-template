import { Config, Effect, Layer, Option, Record, References } from 'effect'

import { ApiServerTest } from '@app-template/api/testing'
import { ChatAssistant, UserRunLimit } from '@app-template/application/chat'
import { AssistantReply, ChatTitle } from '@app-template/application/chat/domain'
import { LlmUsageGlobalBudget, UserLlmUsageLimit } from '@app-template/application/usage'
import { createQueue, SqsClientTest } from '@app-template/packages/aws/testing/e2e'
import { PgClientTest } from '@app-template/packages/db/testing/e2e'
import { AppQueues } from '@app-template/queues'
import { layerApiClientTest, StrangerApiClient } from '@app-template/rest-api/testing'
import { layerWorkersTest } from '@app-template/workers/testing'

/** A fixture: what the workers' assistant answers every reply and title in the stand. */
export const scriptedAnswers = {
  reply: new AssistantReply({
    text: 'The scripted assistant answering the whole reply at once.',
    usage: {
      cacheReadTokens: 100,
      cacheWriteTokens: 20,
      model: 'claude-sonnet-5-5',
      outputTokens: 5,
      promptTokens: 130,
    },
  }),
  title: ChatTitle.make('Scripted chat title'),
}

const ChatAssistantTest = Layer.mock(ChatAssistant, {
  proposeTitle: () => Effect.succeed(scriptedAnswers.title),
  reply: () => Effect.succeed(scriptedAnswers.reply),
})

/**
 * The api sending to the chat's messages' queues, of the test's own, and the worker polling them,
 * no limit bounding a user or the service. Fresh, so the apps share no layer with the test but the
 * database's client and the SDK's.
 */
const Apps = Layer.unwrap(
  Effect.gen(function* () {
    const created = yield* Effect.forEach(AppQueues.queues.classes, (queue) =>
      createQueue(queue.queueName).pipe(Effect.map((url) => [queue.queueName, url] as const)),
    )
    // Decoded by the list's names, as a process decodes `QUEUE_URLS`.
    const queueUrls = yield* AppQueues.queues.decodeUrls(
      Config.succeed(Record.fromEntries(created)),
    )
    return ApiServerTest.pipe(
      Layer.provide(AppQueues.queues.layerSendFromUrls(queueUrls)),
      Layer.merge(layerWorkersTest(queueUrls)),
    )
  }),
).pipe(
  Layer.provide([
    ChatAssistantTest,
    Layer.succeed(UserLlmUsageLimit, Option.none()),
    Layer.succeed(LlmUsageGlobalBudget, Option.none()),
    Layer.succeed(UserRunLimit, Option.none()),
    Layer.succeed(References.MinimumLogLevel, 'Warn'),
  ]),
  Layer.fresh,
)

/** Two browsers on the api: the user's `ApiClient` and a stranger's, each with its own cookies. */
const Browsers = Layer.mergeAll(layerApiClientTest(), StrangerApiClient.layer(''))

/**
 * A helper: the api and the worker in one runtime over the test's database and queues, the
 * assistant scripted, with an `ApiClient` and a stranger's on the api; `SqlClient` stays in
 * context for what the test reads behind the apps.
 */
export const StandTest = Browsers.pipe(
  Layer.provideMerge(Apps),
  Layer.provideMerge([PgClientTest, SqsClientTest]),
)
