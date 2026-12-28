import { Effect, Layer, Ref } from 'effect'
import { FetchHttpClient, HttpClient } from 'effect/http'
import { Toaster } from 'effect/ui/kit'

const lostNoticeId = 'api-lost'

/**
 * The browser's `HttpClient`, for the calls of the api, which says in one notice that the api is
 * lost: not reached, or answered with a 5xx. The notice is raised when calls turn from answered to
 * lost, so a poll that keeps failing does not bring it back once it is gone. It goes at the next
 * answer, or by itself, as where nothing asks again no answer would take it away.
 *
 * The page's one api client sends with it, and the last answer decides for all its calls: of two
 * made at once, one answered and one lost, the notice stays only where the lost one came last.
 */
export const ApiHttpClientLayer = Layer.effect(
  HttpClient.HttpClient,
  Effect.gen(function* () {
    const client = yield* HttpClient.HttpClient
    const toaster = yield* Toaster
    const isLost = yield* Ref.make(false)

    const noteLost = Effect.gen(function* () {
      const wasLost = yield* Ref.getAndSet(isLost, true)

      if (!wasLost) {
        yield* toaster.add({
          id: lostNoticeId,
          priority: 'high',
          timeout: 10_000,
          title: 'The server is not answering',
        })
      }
    })

    const noteAnswered = Effect.gen(function* () {
      const wasLost = yield* Ref.getAndSet(isLost, false)

      if (wasLost) yield* toaster.close(lostNoticeId)
    })

    return client.pipe(
      HttpClient.tap(({ status }) => (status >= 500 ? noteLost : noteAnswered)),
      HttpClient.tapError(() => noteLost),
    )
  }),
).pipe(
  Layer.provide(FetchHttpClient.layer),
  Layer.provide(Layer.succeed(FetchHttpClient.RequestInit, { credentials: 'include' })),
)
