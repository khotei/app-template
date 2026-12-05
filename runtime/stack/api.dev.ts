import { BunHttpServer, BunRuntime } from '@effect/platform-bun'
import { Layer } from 'effect'
import { HttpRouter } from 'effect/http'

import { layerApiApp } from '@app-template/api'
import { ChatEventQueue } from '@app-template/application/chat'
import { httpPort, MinimumLogLevelFromConfig } from '@app-template/kernel/config'

import { PgClientFromConfig } from '#runtime/stack/database.client'
import { SqsServiceFromConfig } from '#runtime/stack/sqs.client'

/**
 * The api's routes on `PORT`, its cookie not `Secure` as this machine serves it over http, over the
 * database its `DATABASE_*` settings name, the SQS client and the chat's event queue's URL and the
 * log level, all read from the process's environment.
 */
const ApiHost = layerApiApp({ secureCookie: false }).pipe(
  Layer.provide(ChatEventQueue.layer),
  Layer.provide([PgClientFromConfig, SqsServiceFromConfig, MinimumLogLevelFromConfig]),
  HttpRouter.serve,
  Layer.provide(BunHttpServer.layerConfig({ port: httpPort })),
)

BunRuntime.runMain(Layer.launch(ApiHost))
