import { BunHttpServer, BunRuntime } from '@effect/platform-bun'
import { Layer } from 'effect'
import { HttpRouter } from 'effect/http'

import { ApiApp } from '@app-template/api'
import { SqsServiceFromConfig } from '@app-template/kernel/aws'
import { CorsFromConfig, httpPort, MinimumLogLevelFromConfig } from '@app-template/kernel/config'
import { PgClientFromConfig } from '@app-template/kernel/postgres'

/**
 * The api's routes on `PORT`, over the database at `DATABASE_URL`, the SQS client and each queue's
 * URL, the log level and the CORS headers, all read from the process's environment.
 */
const ApiHost = ApiApp.pipe(
  Layer.provide([
    PgClientFromConfig,
    SqsServiceFromConfig,
    MinimumLogLevelFromConfig,
    CorsFromConfig,
  ]),
  HttpRouter.serve,
  Layer.provide(BunHttpServer.layerConfig({ port: httpPort })),
)

BunRuntime.runMain(Layer.launch(ApiHost))
