import { Effect, Layer } from 'effect'
import { HttpClient, HttpClientResponse } from 'effect/http'
import { Case } from 'effect/ui/testing'

import { ApiClient } from '#ui-learning/api/api.client'
import { PageHttpClientLayer } from '#ui-learning/api/api.layer'
import { GetChat, ServedChatNoDeps, ServedChatRoute } from '#ui-learning/l19-server/served-chat'

const props = { route: ServedChatRoute.Chat() }

/** An assembly: the client over the lessons' api, answered in the test's process. */
export const ApiClientTest = ApiClient.layer.pipe(Layer.provide(PageHttpClientLayer))

// A stub: an api that is down.
const DownApiClientTest = ApiClient.layer.pipe(
  Layer.provide(
    Layer.succeed(
      HttpClient.HttpClient,
      HttpClient.make((request) =>
        Effect.succeed(HttpClientResponse.fromWeb(request, new Response(null, { status: 503 }))),
      ),
    ),
  ),
)

/**
 * Fixtures: the page with no server behind it, as a browser would build it alone, each a page of
 * the workbench of `make ui-learning-dev`, `/__workbench/ServedChat/<key>`, and a start for a test.
 */
export const ServedChatCases = Case.make(ServedChatNoDeps, {
  start: { layer: GetChat.layer.pipe(Layer.provideMerge(ApiClientTest)), props },
  unavailable: { layer: GetChat.layer.pipe(Layer.provideMerge(DownApiClientTest)), props },
})
