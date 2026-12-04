import { Context, Layer } from 'effect'
import { FetchHttpClient } from 'effect/http'
import { HttpApiClient } from 'effect/http-api'

import { Api } from '#web/shared/api.generated'

/**
 * The path the api answers under on the page's own origin: on a deploy the web's CloudFront routes
 * it to the api, under `make dev` Vite's dev server proxies it (`vite.config.ts`), each removing it
 * before the api sees the path.
 */
export const apiPathPrefix = '/api'

export class ApiClient extends Context.Service<ApiClient, HttpApiClient.ForApi<typeof Api>>()(
  '@app-template/apps/web/shared/ApiClient',
) {
  /** Calls the api on the page's own origin, so it needs no CORS. */
  static readonly layer = Layer.effect(
    this,
    HttpApiClient.make(Api, { baseUrl: apiPathPrefix }),
  ).pipe(Layer.provide(FetchHttpClient.layer))
}
