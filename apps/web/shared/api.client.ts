import { Context, Effect, Layer } from 'effect'
import { FetchHttpClient } from 'effect/http'
import { HttpApiClient } from 'effect/http-api'

import { Api } from '#web/shared/api.generated'

export class ApiClient extends Context.Service<ApiClient, HttpApiClient.ForApi<typeof Api>>()(
  '@app-template/apps/web/shared/ApiClient',
) {
  /**
   * Calls the api through the web's `/api` forward, so the browser stays same-origin. The
   * page's origin is read when the layer is built, as the server imports this file too.
   */
  static readonly layer = Layer.effect(
    this,
    Effect.suspend(() =>
      HttpApiClient.make(Api, { baseUrl: new URL('/api', window.location.origin).href }),
    ),
  ).pipe(Layer.provide(FetchHttpClient.layer))
}
