import { BunHttpServer, BunRuntime } from '@effect/platform-bun'
import { SQSService } from '@effect-aws/client-sqs'
import { Layer } from 'effect'
import { HttpRouter } from 'effect/http'

import { ChatEventQueue } from '@app-template/application/chat'
import { AppEnv } from '@app-template/kernel/config'
import { Database } from '@app-template/kernel/data'
import { QueueSender } from '@app-template/packages/aws/queue'

import { ApiApp, SecureCookie } from '#api/api.layer'

/**
 * The api as a process, on `PORT`, over the settings the stack writes: the queue's sender, one
 * pool for the process's life, the cookie not `Secure`, as the page is served over http. The SQS
 * client reads floci's address, region and credentials from the environment itself.
 * `make app-start` runs it as a `Command.Dev`, `bun run dev` by hand: one file, no branch.
 */
const ApiProcess = ApiApp.pipe(
  Layer.provide([
    QueueSender.layerSqsConfig({
      [ChatEventQueue.queue.name]: AppEnv.CHAT_EVENTS_QUEUE_URL.config,
    }),
    Database.layerClientFromUrl(AppEnv.DATABASE_URL.config),
    Layer.succeed(SecureCookie, false),
  ]),
  // WORKAROUND(no issue): floci's queue URLs are https and its endpoint http, so the client sends
  // to the endpoint, not the URL's host; it goes when floci's URLs name its endpoint.
  Layer.provide(SQSService.layer({ useQueueUrlAsEndpoint: false })),
  HttpRouter.serve,
  Layer.provide(BunHttpServer.layerConfig({ port: AppEnv.PORT.config })),
)

BunRuntime.runMain(Layer.launch(ApiProcess))
