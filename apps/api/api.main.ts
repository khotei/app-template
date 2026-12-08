import { BunHttpServer, BunRuntime } from '@effect/platform-bun'
import { Layer } from 'effect'
import { HttpRouter } from 'effect/http'

import { AppEnv } from '@app-template/kernel/config'

import { ApiApp } from '#api/api.layer'

/**
 * The api as a process: Bun's server on `PORT` over `ApiApp.layerProcess`. `make app-start` runs
 * it as a `Command.Dev`, `bun run dev` by hand: one file, no branch.
 */
ApiApp.layerProcess.pipe(
  HttpRouter.serve,
  Layer.provide(BunHttpServer.layerConfig({ port: AppEnv.PORT.config })),
  Layer.launch,
  BunRuntime.runMain,
)
