import { ConfigProvider, Effect, Layer } from 'effect'
import { FetchHttpClient } from 'effect/http'

import { ApiClient, ApiOutcomes, publishOutcomes } from '@app-template/ui-kernel/api'
import { UiEnv } from '@app-template/ui-packages/config'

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
 * the address the stack hands the web, over the browser's `fetch`; with the `ApiOutcomes` that
 * client publishes, which the page listens to. A missing address is a defect here, as Vite starts
 * and builds nothing without it (`vite.config.ts`).
 */
export const RootLayer = Layer.unwrap(
  Effect.gen(function* () {
    const outcomes = yield* ApiOutcomes
    const baseUrl = yield* UiEnv.config.VITE_API_URL

    return ApiClient.layer({ baseUrl, transformClient: publishOutcomes(outcomes) })
  }),
).pipe(
  Layer.orDie,
  Layer.provide([FetchHttpClient.layer, PageConfigLayer]),
  Layer.provideMerge(ApiOutcomes.layer),
)
