import { BunHttpServer, BunRuntime } from '@effect/platform-bun'
import { SQSService } from '@effect-aws/client-sqs'
import { Effect, Layer } from 'effect'
import { HttpRouter } from 'effect/http'

import { ChatEventQueue } from '@app-template/application/chat'
import { apiPort, chatEventsQueueUrl, databaseUrl } from '@app-template/kernel/config'
import { Db } from '@app-template/kernel/data'
import { QueueSender } from '@app-template/packages/aws/queue'

import { ApiApp, SecureCookie } from '#api/api.layer'

/** The chat's events' sender over the SQS client, to the queue at `CHAT_EVENTS_QUEUE_URL`. */
const ChatQueueSender = Layer.unwrap(
  Effect.gen(function* () {
    const queueUrl = yield* chatEventsQueueUrl
    return QueueSender.layerSqs({ [ChatEventQueue.queue.name]: queueUrl })
  }),
)

/**
 * The api as a process, on `PORT`, over the settings the stack writes: the queue's sender, one
 * pool for the process's life, the cookie not `Secure`, as the page is served over http. The SQS
 * client reads floci's address, region and credentials from the environment itself; floci's queue
 * URLs are https and its endpoint http, so the client sends to the endpoint, not the URL's host.
 * `make app-start` runs it as a `Command.Dev`, `bun run dev` by hand: one file, no branch.
 */
const ApiProcess = ApiApp.pipe(
  Layer.provide([
    ChatQueueSender,
    Db.layerPgClient(databaseUrl),
    Layer.succeed(SecureCookie, false),
  ]),
  Layer.provide(SQSService.layer({ useQueueUrlAsEndpoint: false })),
  HttpRouter.serve,
  Layer.provide(BunHttpServer.layerConfig({ port: apiPort })),
)

BunRuntime.runMain(Layer.launch(ApiProcess))
