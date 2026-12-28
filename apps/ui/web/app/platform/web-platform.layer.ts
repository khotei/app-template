import { ConfigProvider, Effect, Layer } from 'effect'
import { Toaster } from 'effect/ui/kit'

import { ApiClient } from '@app-template/ui-kernel/api'
import { UiEnv } from '@app-template/ui-packages/config'

import { ApiHttpClientLayer } from '#app/platform/api-http-client.layer'

/**
 * The settings Vite hands the page, for the browser's entry and the server's. A build holds them, so
 * the server that runs it needs none in its environment. A file of the web reads them, which the
 * browser asks Vite for on each load, not Effect's default provider: under `vite dev` that sits in
 * the bundled `effect`, which the browser keeps for a year under a hash that covers no setting, so
 * a page would go on calling the api at the address of an earlier start.
 */
export const PageConfigLayer = ConfigProvider.layer(ConfigProvider.fromUnknown(import.meta.env))

/**
 * What `ui/application` leaves open to its host, closed over the browser: the api's one client, at
 * the address the stack hands the web, over the browser's `fetch`; with the `Toaster` of the page,
 * where that client says a lost api. It leaves open the settings alone. A missing address is a
 * defect here, as Vite starts and builds nothing without it (`vite.config.ts`).
 */
export const WebPlatformLayer = Layer.unwrap(
  Effect.map(UiEnv.config.VITE_API_URL, (baseUrl) => ApiClient.layer({ baseUrl })),
).pipe(Layer.orDie, Layer.provide(ApiHttpClientLayer), Layer.provideMerge(Toaster.layer))
