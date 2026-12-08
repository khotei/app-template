import { BunHttpServer, BunRuntime } from '@effect/platform-bun'
import { PgClient } from '@effect/sql-pg'
import { Config, Layer } from 'effect'
import { HttpRouter } from 'effect/http'

import { ApiApp } from '@app-template/api'
import { databaseUrl } from '@app-template/kernel/config'

/**
 * The api on `PORT`, over one pool for the process's life on `DATABASE_URL`, which connects over
 * TLS, the certificate verified against floci's CA in `NODE_EXTRA_CA_CERTS`.
 */
const ApiDev = ApiApp.pipe(
  Layer.provide(PgClient.layerConfig({ url: databaseUrl })),
  HttpRouter.serve,
  Layer.provide(BunHttpServer.layerConfig({ port: Config.Port('PORT') })),
)

BunRuntime.runMain(Layer.launch(ApiDev))
