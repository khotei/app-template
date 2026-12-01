import { Config, Effect } from 'effect'
import {
  HttpClient,
  HttpClientRequest,
  HttpRouter,
  HttpServerRequest,
  HttpServerResponse,
} from 'effect/http'

/**
 * The route that sends the browser's `/api/<path>` to the api's `<path>` and answers with the
 * api's response, so the page calls the api on its own origin. `API_URL` is read per request: the
 * deploy binds every setting an init reads, and the api's URL is no setting of the deployer's.
 */
export const ApiForwardRoute = HttpRouter.use(
  Effect.fnUntraced(function* (router) {
    const http = yield* HttpClient.HttpClient

    yield* router.add('*', '/api/*', (request) =>
      Effect.gen(function* () {
        const apiUrl = yield* Config.URL('API_URL')
        const response = yield* http.execute(
          HttpServerRequest.toClientRequest(request).pipe(
            HttpClientRequest.setUrl(new URL(request.url.replace(/^\/api/, ''), apiUrl)),
            // The api's URL is served by its host name, which the browser's `Host` would override.
            HttpClientRequest.removeHeader('host'),
          ),
        )
        return HttpServerResponse.fromClientResponse(response)
      }).pipe(Effect.orDie),
    )
  }),
)
