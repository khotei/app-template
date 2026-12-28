import { Context, Layer } from 'effect'
import type { HttpClient } from 'effect/http'
import { HttpApiClient } from 'effect/http-api'

import { Api } from '@app-template/application/public/rest-api'

/**
 * The api's client, which leaves open the `HttpClient` each interface sends through. An interface
 * adds what each call does besides by `transformClient`.
 */
export class ApiClient extends Context.Service<ApiClient, HttpApiClient.ForApi<typeof Api>>()(
  '@app-template/apps/ui/kernel/api-client/ApiClient',
) {
  static readonly layer = (options: {
    readonly baseUrl: string
    readonly transformClient?: (client: HttpClient.HttpClient) => HttpClient.HttpClient
  }): Layer.Layer<ApiClient, never, HttpClient.HttpClient> =>
    Layer.effect(ApiClient, HttpApiClient.make(Api, options))
}
