import { Effect, Layer } from 'effect'
import {
  HttpClient,
  HttpRouter,
  HttpServer,
  HttpServerRequest,
  HttpServerResponse,
} from 'effect/http'
import { HttpApiBuilder } from 'effect/http-api'

import { ChatHandler } from '#ui-learning/api/chat.handler'
import { Api } from '#ui-learning/api/chat.http'
import { ChatController } from '#ui-learning/api/chat.service'

const ApiRoutesLayer = HttpApiBuilder.layer(Api).pipe(
  Layer.provide(ChatHandler),
  Layer.provide(ChatController.layer),
  Layer.provide(HttpServer.layerServices),
)

/**
 * An `HttpClient` that the handlers above answer inside the page, so the lessons need no server.
 * Each answer takes 400 ms, as over a network. An app with a server gives `FetchHttpClient.layer`.
 */
export const PageHttpClientLayer = Layer.effect(
  HttpClient.HttpClient,
  Effect.gen(function* () {
    const app = yield* HttpRouter.toHttpEffect(ApiRoutesLayer)
    return HttpClient.make((request) =>
      app.pipe(
        Effect.map((response) => HttpServerResponse.toClientResponse(response, { request })),
        Effect.provideService(
          HttpServerRequest.HttpServerRequest,
          HttpServerRequest.fromClientRequest(request),
        ),
        Effect.scoped,
        Effect.orDie,
        Effect.delay('400 millis'),
      ),
    )
  }),
)
