import { fileURLToPath } from 'node:url'

import { BunHttpServer, BunRuntime } from '@effect/platform-bun'
import { Effect, Layer } from 'effect'
import { HttpRouter } from 'effect/http'

import { httpPort } from '@app-template/kernel/config'
import { BundleClient, BundleReload } from '@app-template/packages/bundle'
import { ClientBundle, WebApp } from '@app-template/web'

/** Where the page asks for the events that reload it. */
const reloadPath = '/reload'

/** The web's folder, whose every save builds the client again. */
const webFolder = fileURLToPath(new URL('../../apps/web', import.meta.url))

const clientEntry = fileURLToPath(new URL('../../apps/web/app/main.ts', import.meta.url))

/** The client bundle the page loads: its latest build, with the code that reloads the page. */
const ClientBundleLive = Layer.effect(
  ClientBundle,
  Effect.gen(function* () {
    const bundle = yield* BundleClient
    const reload = BundleReload.buildScript(reloadPath)
    return { code: Effect.map(bundle.code, (code) => `${code}${reload}`) }
  }),
)

/**
 * The web's routes and the page's reload events on `PORT`, over its client built again on each
 * save; `API_URL`, which the page names, is read from the process's environment.
 */
const WebDev = Layer.mergeAll(
  WebApp.pipe(Layer.provide(ClientBundleLive)),
  BundleReload.layerRoute(reloadPath),
).pipe(
  Layer.provide(BundleClient.layerWatch({ entry: clientEntry, folder: webFolder })),
  HttpRouter.serve,
  Layer.provide(BunHttpServer.layerConfig({ port: httpPort })),
)

BunRuntime.runMain(Layer.launch(WebDev))
