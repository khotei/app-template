import { describe, it } from '@effect/vitest'
import { ConfigProvider, Effect, Layer } from 'effect'
import { FetchHttpClient } from 'effect/http'
import { TestClock } from 'effect/testing'
import { HtmlLocator, HtmlPlay } from 'effect/ui/html/testing'
import { Toaster } from 'effect/ui/kit'
import { Locator, TestHost } from 'effect/ui/testing'

import { ApiClient } from '@app-template/frontend/kernel/api'

import { buildFetch, buildFetchInTurn } from '#testing/fetch.test-fake'
import { WebPage, WebPageNoDeps } from '#web/app/web-page.component'
import { WebRoute } from '#web/app/web-route'
import { ApiClientLayer } from '#web/shared/api-client.layer'
import { ApiHttpClientLayer } from '#web/shared/api-http-client.layer'

const apiUrl = 'http://api.test'

/**
 * The notice while it is open. A closed one stays in the tree until its exit transition ends, which
 * no Play runs.
 */
const notice = HtmlLocator.role('alertdialog', {
  name: 'The API is not answering. Some data may be missing.',
}).pipe(Locator.and(Locator.not(Locator.attr('data-ending-style'))))

/** The page's host, with the api's address, which the page's client reads. */
const WebHostTest = ConfigProvider.layer(ConfigProvider.fromUnknown({ VITE_API_URL: apiUrl })).pipe(
  Layer.provideMerge(TestHost.layer()),
)

/** The page's own services beside its host, for a case that calls the api again after the page. */
const WebPageServicesTest = ApiClientLayer.pipe(
  Layer.provide(ApiHttpClientLayer),
  Layer.provideMerge(Toaster.layer),
  Layer.provideMerge(WebHostTest),
)

const answerOk = async () => Response.json({ status: 'ok' })
const answerDown = async () => new Response('down', { status: 503 })

describe('WebPage', () => {
  it.effect('says in an alert that the health check itself broke', () =>
    Effect.gen(function* () {
      const play = yield* HtmlPlay.make(WebPage, { route: WebRoute.Home() })

      yield* play
        .expect(HtmlLocator.role('alert'))
        .toHaveText('API status unknown: the check itself failed.')
    }).pipe(
      Effect.provide(WebHostTest),
      Effect.provideService(
        FetchHttpClient.Fetch,
        // No `Response`, on which the client dies rather than fails.
        // @ts-expect-error -- an answer `fetch` never gives, in place of a bug of the check
        buildFetch(async () => null),
      ),
    ),
  )

  it.effect('says the status the api answers, and raises no notice', () =>
    Effect.gen(function* () {
      const play = yield* HtmlPlay.make(WebPage, { route: WebRoute.Home() })

      yield* play.expect(HtmlLocator.role('status')).toHaveText('API status: ok')
      yield* play.expect(notice).toBeAbsent()
    }).pipe(
      Effect.provide(WebHostTest),
      Effect.provideService(FetchHttpClient.Fetch, buildFetch(answerOk)),
    ),
  )

  it.effect('says a lost api in a notice that stays, and the status as unavailable', () =>
    Effect.gen(function* () {
      const play = yield* HtmlPlay.make(WebPage, { route: WebRoute.Home() })

      yield* TestClock.adjust('1 minute')

      yield* play.expect(notice).toHaveCount(1)
      yield* play.expect(HtmlLocator.role('status')).toHaveText('API status: unavailable')
    }).pipe(
      Effect.provide(WebHostTest),
      Effect.provideService(FetchHttpClient.Fetch, buildFetch(answerDown)),
    ),
  )

  it.effect('does not bring back at the next failure a notice the user closed', () =>
    Effect.gen(function* () {
      const api = yield* ApiClient
      const play = yield* HtmlPlay.make(WebPageNoDeps, { route: WebRoute.Home() })
      yield* play.click(HtmlLocator.role('button', { name: 'Dismiss' }))
      yield* play.expect(notice).toBeAbsent()

      yield* Effect.exit(api.health.get())

      yield* play.expect(notice).toBeAbsent()
    }).pipe(
      Effect.provide(WebPageServicesTest),
      Effect.provideService(FetchHttpClient.Fetch, buildFetchInTurn([answerDown, answerDown])),
    ),
  )

  it.effect('takes the notice away once the api answers', () =>
    Effect.gen(function* () {
      const api = yield* ApiClient
      const play = yield* HtmlPlay.make(WebPageNoDeps, { route: WebRoute.Home() })
      yield* play.expect(notice).toExist()

      yield* Effect.exit(api.health.get())

      yield* play.expect(notice).toBeAbsent()
    }).pipe(
      Effect.provide(WebPageServicesTest),
      Effect.provideService(FetchHttpClient.Fetch, buildFetchInTurn([answerDown, answerOk])),
    ),
  )
})
