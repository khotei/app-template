import { ConfigProvider, Effect, Layer } from 'effect'
import { Toaster } from 'effect/ui/kit'

import { ApiClient } from '@app-template/ui-kernel/api'
import { UiEnv } from '@app-template/ui-packages/config'

import { ApiHttpClientLayer } from '#app/infra/api-http-client.layer'

/**
 * The settings Vite hands the page, in the browser and on the server. A build holds them, so the
 * server that runs it needs none in its environment. A file of the web reads them, which the
 * browser asks Vite for on each load, not Effect's default provider: under `vite dev` that sits in
 * the bundled `effect`, which the browser keeps for a year under a hash that covers no setting, so
 * a page would go on calling the api at the address of an earlier start.
 *
 * A test, which no Vite builds, gives the settings by the provider around it.
 */
const PageConfigLayer = ConfigProvider.layerAdd(ConfigProvider.fromUnknown(import.meta.env), {
  asPrimary: true,
})

/**
 * What `ui/application` leaves open to its host, closed over the browser: the api's one client, at
 * the address the stack hands the web, over the browser's `fetch`; with the `Toaster` of the page,
 * where that client says a lost api. A missing address is a defect here, as Vite starts and builds
 * nothing without it (`vite.config.ts`).
 */
export const WebRootLayer = Layer.unwrap(
  Effect.map(UiEnv.config.VITE_API_URL, (baseUrl) => ApiClient.layer({ baseUrl })),
).pipe(
  Layer.orDie,
  Layer.provide([ApiHttpClientLayer, PageConfigLayer]),
  Layer.provideMerge(Toaster.layer),
)
