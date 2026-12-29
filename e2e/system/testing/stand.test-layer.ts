import { Config, Effect, Layer, Option, Record, References, UndefinedOr } from 'effect'

import { ChatAssistant, UserRunLimit } from '@app-template/application/chat'
import {
  layerApiClientTest,
  StrangerApiClient,
} from '@app-template/application/public/rest-api/testing'
import { LlmUsageGlobalBudget, UserLlmUsageLimit } from '@app-template/application/usage'
import type { LlmUsageLimit } from '@app-template/application/usage/domain'
import { createQueue, SqsClientTest } from '@app-template/core-packages/aws/testing/e2e'
import { PgClientTest } from '@app-template/core-packages/db/testing/e2e'
import { buildAnthropicAnswer, layerAnthropicTest } from '@app-template/kernel/llm/testing'
import { AppQueues } from '@app-template/queues'
import { ApiServerTest } from '@app-template/server/testing'
import { layerWorkersTest } from '@app-template/workers/testing'

/** A fixture: the text of every reply and the title of every chat in the stand. */
export const scriptedAnswers = {
  reply: 'The scripted assistant answering the whole reply at once.',
  title: 'Scripted chat title',
}

const titleModel = 'claude-haiku-5-5'

/** What a case sets otherwise than the stand does. */
export interface StandOptions {
  /** How Anthropic's API responds to a reply's request: by default with the scripted one. */
  readonly respondToReply?: Effect.Effect<Response>
  /** The most each user may spend in a period: by default no limit. */
  readonly userLlmUsageLimit?: LlmUsageLimit
  /** The one queue SQS refuses the api's messages to: by default none. */
  readonly refusedQueue?: (typeof AppQueues.queues.classes)[number]['queueName']
}

/** The chat's own assistant, Anthropic's API scripted: a title's request is told by its model. */
const layerChatAssistantTest = (respondToReply: Effect.Effect<Response>) =>
  ChatAssistant.layer({ replyModel: 'claude-sonnet-5-5', titleModel }).pipe(
    Layer.provide(
      layerAnthropicTest((model) =>
        model === titleModel
          ? Effect.sync(() =>
              buildAnthropicAnswer(JSON.stringify({ title: scriptedAnswers.title })),
            )
          : respondToReply,
      ),
    ),
  )

/**
 * The api sending to the chat's messages' queues, of the test's own, and the worker polling them,
 * neither the service nor a user's Runs bounded. Fresh, so the apps share no layer with the test
 * but the database's client and the SDK's.
 */
const layerAppsTest = ({
  respondToReply = Effect.sync(() => buildAnthropicAnswer(scriptedAnswers.reply)),
  userLlmUsageLimit,
  refusedQueue,
}: StandOptions) =>
  Layer.unwrap(
    Effect.gen(function* () {
      const created = yield* Effect.forEach(
        AppQueues.queues.classes,
        (queue) =>
          createQueue(queue.queueName).pipe(Effect.map((url) => [queue.queueName, url] as const)),
        { concurrency: 1 },
      )
      // Decoded by the list's names, as a process decodes `QUEUE_URLS`.
      const queueUrls = yield* AppQueues.queues.decodeUrls(
        Config.succeed(Record.fromEntries(created)),
      )
      // SQS refuses a message to a queue it does not hold.
      const sendUrls = {
        ...queueUrls,
        ...UndefinedOr.map(refusedQueue, (name) => ({ [name]: `${queueUrls[name]}-absent` })),
      }
      return ApiServerTest.pipe(
        Layer.provide(AppQueues.queues.layerSendFromUrls(sendUrls)),
        Layer.merge(layerWorkersTest(queueUrls)),
      )
    }),
  ).pipe(
    Layer.provide([
      layerChatAssistantTest(respondToReply),
      Layer.succeed(UserLlmUsageLimit, Option.fromUndefinedOr(userLlmUsageLimit)),
      Layer.succeed(LlmUsageGlobalBudget, Option.none()),
      Layer.succeed(UserRunLimit, Option.none()),
      Layer.succeed(References.MinimumLogLevel, 'Warn'),
    ]),
    Layer.fresh,
  )

/** Two browsers on the api: the user's `ApiClient` and a stranger's, each with its own cookies. */
const BrowsersTest = Layer.mergeAll(layerApiClientTest(), StrangerApiClient.layer(''))

/**
 * A helper: the api and the worker in one runtime over the test's database and queues, the
 * language model's answers scripted, with an `ApiClient` and a stranger's on the api.
 */
export const layerStandTest = (options: StandOptions = {}) =>
  BrowsersTest.pipe(
    Layer.provideMerge(layerAppsTest(options)),
    Layer.provide([PgClientTest, SqsClientTest]),
  )
