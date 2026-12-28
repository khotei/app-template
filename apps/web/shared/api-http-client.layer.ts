import { Effect, Layer, Ref } from 'effect'
import { FetchHttpClient, HttpClient } from 'effect/http'
import { Toaster } from 'effect/ui/kit'

const lostNoticeId = 'api-lost'

/**
 * The browser's `HttpClient`, for the calls of the api, which says in one notice that the api is
 * lost: not reached, or answered with a 5xx. The notice is raised when calls turn from answered to
 * lost, so a poll that keeps failing does not bring it back once the user closed it.
 *
 * The page's one api client sends with it: whether the api is lost is one state for all that call.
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
          timeout: 0,
          title: 'The API is not answering. Some data may be missing.',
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
).pipe(Layer.provide(FetchHttpClient.layer))
