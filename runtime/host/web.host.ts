import { fileURLToPath } from 'node:url'

import { BunHttpServer, BunRuntime } from '@effect/platform-bun'
import { Layer } from 'effect'
import { HttpRouter } from 'effect/http'

import { httpPort } from '@app-template/kernel/config'
import { BundleClient, BundleReload } from '@app-template/packages/bundle'
import { ClientBundle, WebApp } from '@app-template/web'

/** Where the page asks for the events that reload it. */
const reloadPath = '/reload'

/** The web's folder, whose every save builds the client again. */
const webFolder = fileURLToPath(new URL('../../apps/web', import.meta.url))

const clientEntry = fileURLToPath(new URL('../../apps/web/app/main.ts', import.meta.url))

/**
 * The web's routes and the page's reload events on `PORT`, over its client built again on each
 * save; `API_URL`, which the page names, is read from the process's environment.
 */
const WebHost = Layer.mergeAll(
  WebApp.pipe(Layer.provide(BundleReload.layerBundle(ClientBundle, reloadPath))),
  BundleReload.layerRoute(reloadPath),
).pipe(
  Layer.provide(BundleClient.layerWatch({ entry: clientEntry, folder: webFolder })),
  HttpRouter.serve,
  Layer.provide(BunHttpServer.layerConfig({ port: httpPort })),
)

BunRuntime.runMain(Layer.launch(WebHost))
