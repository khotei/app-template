import { Effect, Layer } from 'effect'
import { FetchHttpClient } from 'effect/http'

import { ApiClient } from '@app-template/frontend/kernel/api'
import { WebEnv } from '@app-template/packages/ui/config'

/**
 * The api's client of the page, at the address the stack hands the web. A missing address is a
 * defect here, as Vite starts and builds nothing without it (`vite.config.ts`).
 */
export const ApiClientLayer = Layer.unwrap(
  Effect.map(WebEnv.config.VITE_API_URL, (baseUrl) => ApiClient.layer({ baseUrl })),
).pipe(Layer.provide(FetchHttpClient.layer), Layer.orDie)
