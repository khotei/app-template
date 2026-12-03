import { BunHttpServer, BunRuntime } from '@effect/platform-bun'
import { Layer } from 'effect'
import { HttpRouter } from 'effect/http'

import { ApiApp } from '@app-template/api'
import { SqsServiceFromConfig } from '@app-template/kernel/aws'
import { CorsFromConfig, httpPort, MinimumLogLevelFromConfig } from '@app-template/kernel/config'

import { layerPgClientFromConfig } from '#runtime/clients/database.client'

/**
 * The api's routes on `PORT`, over the database its `DATABASE_*` settings name, the SQS client and
 * each queue's URL, the log level and the CORS headers, all read from the process's environment.
 */
const ApiHost = ApiApp.pipe(
  Layer.provide([
    layerPgClientFromConfig({}),
    SqsServiceFromConfig,
    MinimumLogLevelFromConfig,
    CorsFromConfig,
  ]),
  HttpRouter.serve,
  Layer.provide(BunHttpServer.layerConfig({ port: httpPort })),
)

BunRuntime.runMain(Layer.launch(ApiHost))
