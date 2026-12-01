import { Context, Effect, Layer } from 'effect'
import { FetchHttpClient } from 'effect/http'
import { HttpApiClient } from 'effect/http-api'

import { Api } from '#web/shared/api.generated'

/** The name of the page's `<meta>` whose content is the api's address. */
export const apiUrlMetaName = 'api-url'

export class ApiClient extends Context.Service<ApiClient, HttpApiClient.ForApi<typeof Api>>()(
  '@app-template/apps/web/shared/ApiClient',
) {
  /**
   * Calls the api at the address the server rendered into the page, on another origin. The page
   * is read when the layer is built, as the server imports this file too.
   */
  static readonly layer = Layer.effect(
    this,
    Effect.suspend(() => {
      const apiUrlMeta = document.querySelector<HTMLMetaElement>(`meta[name="${apiUrlMetaName}"]`)
      return HttpApiClient.make(Api, { baseUrl: apiUrlMeta?.content })
    }),
  ).pipe(Layer.provide(FetchHttpClient.layer))
}
