import { Effect, Layer } from 'effect'
import { FetchHttpClient } from 'effect/http'

import { ApiClient, ApiOutcomes, publishOutcomes } from '@app-template/ui-kernel/api'
import { UiEnv } from '@app-template/ui-packages/config'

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
).pipe(Layer.orDie, Layer.provide(FetchHttpClient.layer), Layer.provideMerge(ApiOutcomes.layer))
