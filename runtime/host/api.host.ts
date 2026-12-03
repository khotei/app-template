import { BunHttpServer, BunRuntime } from '@effect/platform-bun'
import { Array as Arr, Layer } from 'effect'
import { HttpRouter } from 'effect/http'

import { ApiApp } from '@app-template/api'
import { ChatQueues } from '@app-template/application/chat'
import { SqsServiceFromConfig, StageQueueSender } from '@app-template/kernel/aws'
import { CorsFromConfig, httpPort, MinimumLogLevelFromConfig } from '@app-template/kernel/config'
import { PgClientFromConfig } from '@app-template/kernel/postgres'

/** Each of the chat's queue senders, to the queue at the URL its setting names. */
const ChatQueuesFromUrls = Layer.mergeAll(...Arr.map(ChatQueues, StageQueueSender.layerUrl)).pipe(
  Layer.provide(SqsServiceFromConfig),
)

/**
 * The api's routes on `PORT`, over the database at `DATABASE_URL`, each queue at its URL, the log
 * level and the CORS headers, all read from the process's environment.
 */
const ApiHost = ApiApp.pipe(
  Layer.provide([
    PgClientFromConfig,
    ChatQueuesFromUrls,
    MinimumLogLevelFromConfig,
    CorsFromConfig,
  ]),
  HttpRouter.serve,
  Layer.provide(BunHttpServer.layerConfig({ port: httpPort })),
)

BunRuntime.runMain(Layer.launch(ApiHost))
