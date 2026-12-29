import { Effect, Layer } from 'effect'
import { FetchHttpClient } from 'effect/http'

import { ApiClient, ApiClientEvents } from '@app-template/ui-kernel/api-client'
import { UiEnv } from '@app-template/ui-packages/config'

/**
 * What `ui/application` and `ui/headless` leave open to their host, closed over the browser: the api's one client, at
 * the address the stack hands the web, over the browser's `fetch`, which sends the user's cookie to
 * the api's origin; with the `ApiClientEvents` that client publishes, which the page listens to. A
 * missing address is a defect here, as Vite starts and builds nothing without it
 * (`vite.config.ts`).
 */
export const RootLayer = Layer.unwrap(
  Effect.gen(function* () {
    const events = yield* ApiClientEvents
    const baseUrl = yield* UiEnv.config.VITE_API_URL

    return ApiClient.layer({ baseUrl, transformClient: ApiClientEvents.publishTo(events) })
  }),
).pipe(
  Layer.orDie,
  Layer.provide(FetchHttpClient.layer),
  Layer.provide(Layer.succeed(FetchHttpClient.RequestInit, { credentials: 'include' })),
  Layer.provideMerge(ApiClientEvents.layer),
)
