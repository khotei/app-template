import { Context, Layer } from 'effect'
import type { HttpClient } from 'effect/http'
import { HttpApiClient } from 'effect/http-api'

import { Api } from '@app-template/application/public/rest-api'

import { layerIdentityMiddleware } from '#kernel/api/identity-middleware.layer'

/** The api's client, one user's, which leaves open the `HttpClient` each interface sends through. */
export class ApiClient extends Context.Service<ApiClient, HttpApiClient.ForApi<typeof Api>>()(
  '@app-template/apps/ui/kernel/api/ApiClient',
) {
  static readonly layer = (options: {
    readonly baseUrl: string
  }): Layer.Layer<ApiClient, never, HttpClient.HttpClient> =>
    Layer.effect(ApiClient, HttpApiClient.make(Api, options)).pipe(
      Layer.provide(layerIdentityMiddleware(options)),
    )
}
