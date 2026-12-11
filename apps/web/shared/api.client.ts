import { Context, Layer } from 'effect'
import { FetchHttpClient } from 'effect/http'
import { HttpApiClient } from 'effect/http-api'

import { apiRoute } from '@app-template/packages/ui'

import { Api } from '#web/shared/api.generated'

export class ApiClient extends Context.Service<ApiClient, HttpApiClient.ForApi<typeof Api>>()(
  '@app-template/apps/web/shared/ApiClient',
) {
  /**
   * Calls the api under its route's prefix on the page's own origin, so it needs no CORS: on a
   * deploy the web's CloudFront routes the prefix to the api, under `make app-start` Vite's dev
   * server proxies it (`vite.config.ts`), each removing it before the api sees the path.
   */
  static readonly layer = Layer.effect(
    this,
    HttpApiClient.make(Api, { baseUrl: apiRoute.prefix }),
  ).pipe(Layer.provide(FetchHttpClient.layer))
}
