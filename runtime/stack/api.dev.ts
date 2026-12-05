import { BunHttpServer, BunRuntime } from '@effect/platform-bun'
import { Config, Layer, References } from 'effect'
import { HttpRouter } from 'effect/http'

import { ApiApp } from '@app-template/api'
import { logLevel } from '@app-template/kernel/config'

/**
 * The api on `PORT` at the log level `LOG_LEVEL` names. The pool connects over TLS, the
 * certificate verified against floci's CA in `NODE_EXTRA_CA_CERTS`.
 */
const ApiHost = ApiApp.pipe(
  Layer.provide(Layer.effect(References.MinimumLogLevel, logLevel)),
  HttpRouter.serve,
  Layer.provide(BunHttpServer.layerConfig({ port: Config.Port('PORT') })),
)

BunRuntime.runMain(Layer.launch(ApiHost))
