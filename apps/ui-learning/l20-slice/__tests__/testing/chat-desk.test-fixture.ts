import { Effect, Layer, pipe, String as Str } from 'effect'
import { HttpClient, type HttpClientRequest, HttpClientResponse } from 'effect/http'
import { Case } from 'effect/ui/testing'

import { PageHttpClientLayer } from '#ui-learning/api/api.layer'
import { chatsPath } from '#ui-learning/api/chat.http'
import { ChatDesk } from '#ui-learning/l20-slice/chat-desk'

// The page's own api, but for the first call that `isLost` picks: it is answered with a 503.
const layerLossyHttpClientTest = (
  isLost: (request: HttpClientRequest.HttpClientRequest) => boolean,
): Layer.Layer<HttpClient.HttpClient> =>
  Layer.effect(
    HttpClient.HttpClient,
    Effect.gen(function* () {
      const client = yield* HttpClient.HttpClient
      let isLosing = true
      return HttpClient.transform(client, (answer, request) => {
        if (!isLosing || !isLost(request)) return answer
        isLosing = false
        return Effect.succeed(
          HttpClientResponse.fromWeb(request, new Response(null, { status: 503 })),
        )
      })
    }),
  ).pipe(Layer.provide(PageHttpClientLayer))

/**
 * Fixtures: the desk over the page's own api, and over one that loses the first call of a kind,
 * each a page of the workbench, `/__workbench/ChatDesk/<key>`, and a start for a test.
 *
 * The cases give the desk an `HttpClient` and nothing else, so they know no name of yours but
 * `ChatDesk`. The type is written out for the same reason: inferred, it would name your queries,
 * and ask you to export them.
 */
export const ChatDeskCases: Record<
  'askLost' | 'chatLost' | 'listLost' | 'live',
  Case.Case<typeof ChatDesk>
> = Case.make(ChatDesk, {
  askLost: { layer: layerLossyHttpClientTest(({ method }) => method === 'POST') },
  chatLost: {
    layer: layerLossyHttpClientTest(({ url }) => pipe(url, Str.includes(`${chatsPath}/`))),
  },
  listLost: { layer: layerLossyHttpClientTest(({ url }) => pipe(url, Str.endsWith(chatsPath))) },
  live: { layer: PageHttpClientLayer },
})
