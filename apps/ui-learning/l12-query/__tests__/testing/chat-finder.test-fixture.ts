import { Effect, Layer, Number as Num, Option, Ref } from 'effect'
import { HttpApiClientError } from 'effect/http-api'
import { Case } from 'effect/ui/testing'

import { ApiClient } from '#ui-learning/api/api.client'
import { PageHttpClientLayer } from '#ui-learning/api/api.layer'
import {
  ChatFinderLayer,
  ChatFinderNoDeps,
  GetChat,
  SearchChats,
} from '#ui-learning/l12-query/chat-finder'

const unavailable = new HttpApiClientError.HttpApiClientError({
  kind: 'StatusCodeError',
  status: 503,
})

const SearchChatsTest = SearchChats.layer.pipe(
  Layer.provide(ApiClient.layer),
  Layer.provide(PageHttpClientLayer),
)

// Read once, with a reply still to come, so the page asks again: that read fails, and each later.
const GetChatTest = GetChat.toLayer(
  Effect.gen(function* () {
    const reads = yield* Ref.make(0)
    return () =>
      Effect.flatMap(
        Ref.getAndUpdate(reads, (count) => Num.increment(count)),
        (read) =>
          read === 0
            ? Effect.succeed({
                runs: [{ ask: 'How does a Layer work?', reply: Option.none() }],
                title: 'Layers',
              })
            : Effect.fail(unavailable).pipe(Effect.delay('400 millis')),
      )
  }),
)

/**
 * Fixtures: the finder over the page's own api, and two that it can't show by itself, each a page
 * of the workbench, `/__workbench/ChatFinder/<key>`, and a start for a test.
 *
 * ⚛️ No mocked `fetch` and no fake server: a case gives a query another answer, by `toLayer`.
 */
export const ChatFinderCases = Case.make(ChatFinderNoDeps, {
  cut: {
    layer: Layer.merge(SearchChatsTest, GetChatTest),
    model: { chatId: Option.some('c3' as const), title: '' },
  },
  nothing: { layer: ChatFinderLayer, model: { chatId: Option.none(), title: 'zzz' } },
  start: { layer: ChatFinderLayer },
  unavailable: {
    layer: Layer.merge(
      SearchChats.toLayer(() => Effect.fail(unavailable)),
      GetChat.toLayer(() => Effect.fail(unavailable)),
    ),
  },
})
