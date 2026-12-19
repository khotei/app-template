import { BunHttpServer, BunRuntime } from '@effect/platform-bun'
import { Effect, Layer } from 'effect'
import { HttpRouter } from 'effect/http'

import { AppEnv } from '@app-template/kernel/config'

import { ApiApp } from '#api/api.layer'

/**
 * The api as a process, which `make app-start` runs as a `Command.Dev`, `bun run dev` by hand: one
 * file, no branch.
 */
Effect.gen(function* () {
  yield* AppEnv.logSource
  return yield* ApiApp.layerProcess.pipe(
    HttpRouter.serve,
    Layer.provide(BunHttpServer.layerConfig({ port: AppEnv.config.PORT })),
    Layer.launch,
  )
}).pipe(BunRuntime.runMain)
