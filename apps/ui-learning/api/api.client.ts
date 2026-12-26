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
}
