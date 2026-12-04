import { BunHttpServer, BunRuntime } from '@effect/platform-bun'
import { Layer } from 'effect'
import { HttpRouter } from 'effect/http'

import { ApiApp, ApiQueues } from '@app-template/api'
import { httpPort, MinimumLogLevelFromConfig } from '@app-template/kernel/config'

import { layerPgClientFromConfig } from '#runtime/clients/database.client'
import { SqsServiceFromConfig } from '#runtime/clients/sqs.client'

/**
 * The api's routes on `PORT`, over the database its `DATABASE_*` settings name, the SQS client and
 * each queue's URL and the log level, all read from the process's environment.
 */
const ApiHost = ApiApp.pipe(
  Layer.provide(ApiQueues),
  Layer.provide([layerPgClientFromConfig({}), SqsServiceFromConfig, MinimumLogLevelFromConfig]),
  HttpRouter.serve,
  Layer.provide(BunHttpServer.layerConfig({ port: httpPort })),
)

BunRuntime.runMain(Layer.launch(ApiHost))
