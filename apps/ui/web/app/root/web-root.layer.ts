import { Effect, Layer } from 'effect'
import { Toaster } from 'effect/ui/kit'

import { ApiClient } from '@app-template/ui-kernel/api'
import { ApiHttpClientLayer, PageConfigLayer } from '@app-template/ui-kernel/web-bootstrap'
import { UiEnv } from '@app-template/ui-packages/config'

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
