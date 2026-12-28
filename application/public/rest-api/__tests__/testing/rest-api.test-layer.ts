import { Clock, Context, Effect, Layer, Ref } from 'effect'
import { Cookies, HttpClient } from 'effect/http'
import { HttpApiClient, HttpApiMiddleware } from 'effect/http-api'

import { Api } from '#rest-api/api.http'
import { IdentityMiddleware } from '#rest-api/identity/identity.middleware'

/**
 * A test client: the api's own client, decoding into the domain's models and errors, for its tests
 * and the e2e. It sends a guarded call as it is, so a case says itself whether its user is known.
 */
export class ApiClient extends Context.Service<ApiClient, HttpApiClient.ForApi<typeof Api>>()(
  '@app-template/application/public/rest-api/__tests__/testing/ApiClient',
) {
  static readonly layer = (baseUrl: string): Layer.Layer<ApiClient, never, HttpClient.HttpClient> =>
    Layer.effect(ApiClient, HttpApiClient.make(Api, { baseUrl })).pipe(
      Layer.provide(
        HttpApiMiddleware.layerClient(IdentityMiddleware, ({ next, request }) => next(request)),
      ),
    )
}

/** The host `BunHttpServer.layerTest` serves on; a cookie is scoped to a host, whatever its TCP port. */
const testServerUrl = 'http://127.0.0.1'

/**
 * A test client: an `ApiClient` on `baseUrl` with a cookie jar of its own that starts from
 * `cookies`, set by the test server's host, as a browser's would, over the `HttpClient` in
 * context; the `HttpClient` it puts in context sends through the same jar.
 */
export const layerApiClientTest = (baseUrl = '', cookies = Cookies.empty) =>
  ApiClient.layer(baseUrl).pipe(
    Layer.provideMerge(
      Layer.effect(
        HttpClient.HttpClient,
        Effect.gen(function* () {
          const http = yield* HttpClient.HttpClient

          const now = yield* Clock.currentTimeMillis
          const jar = yield* Ref.make(Cookies.mergeIntoArray([], testServerUrl, cookies, now))
          return HttpClient.withCookiesRef(http, jar)
        }),
      ),
    ),
  )

/**
 * A test client: another user's browser on the same api, an `ApiClient` with a cookie jar of its
 * own.
 */
export class StrangerApiClient extends Context.Service<
  StrangerApiClient,
  HttpApiClient.ForApi<typeof Api>
>()('@app-template/application/public/rest-api/__tests__/testing/StrangerApiClient') {
  static readonly layer = (
    baseUrl: string,
  ): Layer.Layer<StrangerApiClient, never, HttpClient.HttpClient> =>
    Layer.effect(StrangerApiClient, ApiClient).pipe(Layer.provide(layerApiClientTest(baseUrl)))
}
