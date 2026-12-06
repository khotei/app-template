import { BunHttpServer, BunRuntime } from '@effect/platform-bun'
import { Config, Layer } from 'effect'
import { HttpRouter } from 'effect/http'

import { ApiApp } from '@app-template/api'

/**
 * The api on `PORT`. The pool connects over TLS, the certificate verified against floci's CA in
 * `NODE_EXTRA_CA_CERTS`.
 */
const ApiDev = ApiApp.pipe(
  HttpRouter.serve,
  Layer.provide(BunHttpServer.layerConfig({ port: Config.Port('PORT') })),
)

BunRuntime.runMain(Layer.launch(ApiDev))
