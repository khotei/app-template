import { Context, Layer } from 'effect'
import { HttpApiClient } from 'effect/http-api'

import { Api } from '#ui-learning/api/chat.http'

export class ApiClient extends Context.Service<ApiClient, HttpApiClient.ForApi<typeof Api>>()(
  '@app-template/apps/ui-learning/api/ApiClient',
) {
  /** Its `HttpClient` stays open, so what sends the requests is picked where the page is put up. */
  static readonly layer = Layer.effect(
    this,
    HttpApiClient.make(Api, { baseUrl: 'http://api.test' }),
  )

  /** For a page whose own server answers the api too: a request goes to the page's own address. */
  static readonly layerSameOrigin = Layer.effect(this, HttpApiClient.make(Api))
}
