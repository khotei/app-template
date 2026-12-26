import { Effect, Layer } from 'effect'
import {
  HttpClient,
  HttpRouter,
  HttpServer,
  HttpServerError,
  HttpServerRequest,
  HttpServerResponse,
} from 'effect/http'
import { HttpApiBuilder } from 'effect/http-api'

import { ChatController } from '#ui-learning/api/chat-controller.service'
import { ChatHandler } from '#ui-learning/api/chat.handler'
import { Api } from '#ui-learning/api/chat.http'
import { ShareController } from '#ui-learning/api/share-controller.service'
import { ShareHandler } from '#ui-learning/api/share.handler'

/** The api's routes, for the router of a server that answers a browser. */
export const ApiRoutesLayer = HttpApiBuilder.layer(Api).pipe(
  Layer.provide(ChatHandler),
  Layer.provide(ShareHandler),
  Layer.provide(ChatController.layer),
  Layer.provide(ShareController.layer),
  Layer.provide(HttpServer.layerServices),
)

/**
 * An `HttpClient` that the handlers above answer inside the process that builds it: the page, so
 * that the lessons need no server, or the server that draws a page. Each answer takes 400 ms, as
 * over a network. An app with a server gives `FetchHttpClient.layer`. A bug in a handler answers
 * 500, as a server does, and the console names it.
 */
export const PageHttpClientLayer = Layer.effect(
  HttpClient.HttpClient,
  Effect.gen(function* () {
    const app = yield* HttpRouter.toHttpEffect(ApiRoutesLayer)
    return HttpClient.make((request) =>
      app.pipe(
        Effect.tapCause((cause) => Effect.logError('request failed', cause)),
        Effect.catchCause((cause) =>
          Effect.map(HttpServerError.causeResponse(cause), ([response]) => response),
        ),
        Effect.map((response) => HttpServerResponse.toClientResponse(response, { request })),
        Effect.provideService(
          HttpServerRequest.HttpServerRequest,
          HttpServerRequest.fromClientRequest(request),
        ),
        Effect.scoped,
        Effect.delay('400 millis'),
      ),
    )
  }),
)
