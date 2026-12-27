import { Layer } from 'effect'
import { FetchHttpClient } from 'effect/http'

import { ApiClient } from '@app-template/frontend/kernel/api'
import { apiRoute } from '@app-template/packages/ui'

/**
 * The api's client of the page, which calls the api under its route's prefix on the page's own
 * origin, so it needs no CORS: on a deploy the web's CloudFront routes the prefix to the api, under
 * `make app-start` Vite's dev server proxies it (`vite.config.ts`), each removing it before the api
 * sees the path.
 */
export const ApiClientLayer = ApiClient.layer({ baseUrl: apiRoute.prefix }).pipe(
  Layer.provide(FetchHttpClient.layer),
)
