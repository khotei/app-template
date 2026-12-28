import { assert, describe, it } from '@effect/vitest'
import { Array as Arr, ConfigProvider, Effect, Layer } from 'effect'
import { FetchHttpClient } from 'effect/http'
import { Spy, TestClock } from 'effect/testing'
import { HtmlLocator, HtmlPlay } from 'effect/ui/html/testing'
import { Locator, TestHost } from 'effect/ui/testing'

import { ApiClient } from '@app-template/ui-kernel/api'

import { Root } from '#app/bootstrap/root.component'
import { RootLayer } from '#app/bootstrap/root.layer'
import { Pages } from '#pages/pages.component'
import { PagesRoute } from '#pages/pages.route'
import { buildFetch, buildFetchInTurn } from '#testing/fetch.test-fake'

const apiUrl = 'http://api.test'

/**
 * The notice while it is open. A closed one stays in the tree until its exit transition ends, which
 * no Play runs.
 */
const notice = HtmlLocator.role('alertdialog', { name: 'The server is not answering' }).pipe(
  Locator.and(Locator.not(Locator.attr('data-ending-style'))),
)

/** The page's host, with the api's address, which the page's client reads. */
const WebHostTest = ConfigProvider.layer(ConfigProvider.fromUnknown({ VITE_API_URL: apiUrl })).pipe(
  Layer.provideMerge(TestHost.layer()),
)

/** The page's own services beside its host, for a case that calls the api again after the page. */
const PagesServicesTest = RootLayer.pipe(Layer.provideMerge(WebHostTest))

const identity = { userId: '01980000-0000-7000-8000-000000000001' }

const answerOk = async () => Response.json({ status: 'ok' })
const answerDown = async () => new Response('down', { status: 503 })

describe('Pages', () => {
  it.effect('has the api recognise the user, then authenticate them, as the page opens', () => {
    const fetch = Spy.make(async (url: RequestInfo | URL, init?: RequestInit) =>
      Response.json(
        new URL(new Request(url).url).pathname === '/health' ? { status: 'ok' } : identity,
        { status: init?.method === 'POST' ? 201 : 200 },
      ),
    )
    return Effect.gen(function* () {
      const play = yield* HtmlPlay.make(Root, { route: PagesRoute.Home() })

      yield* play.expect(HtmlLocator.role('status')).toHaveText('API status: ok')

      assert.deepStrictEqual(
        Arr.filter(
          Arr.map(Spy.args(fetch), ([url, init]) => `${init?.method} ${new Request(url).url}`),
          (call) => call.endsWith('/identity'),
        ),
        [`POST ${apiUrl}/identity`, `GET ${apiUrl}/identity`],
      )
    }).pipe(
      Effect.provide(WebHostTest),
      Effect.provideService(FetchHttpClient.Fetch, buildFetch(fetch)),
    )
  })

  it.effect('says in an alert that the health check itself broke', () =>
    Effect.gen(function* () {
      const play = yield* HtmlPlay.make(Root, { route: PagesRoute.Home() })

      yield* play
        .expect(HtmlLocator.role('alert'))
        .toHaveText('API status unknown: the check itself failed.')
    }).pipe(
      Effect.provide(WebHostTest),
      Effect.provideService(
        FetchHttpClient.Fetch,
        buildFetch(async (url) =>
          // No `Response`, on which the client dies rather than fails.
          // @ts-expect-error -- an answer `fetch` never gives, in place of a bug of the check
          new Request(url).url === `${apiUrl}/health` ? null : answerOk(),
        ),
      ),
    ),
  )

  it.effect('says the status the api answers, and raises no notice', () =>
    Effect.gen(function* () {
      const play = yield* HtmlPlay.make(Root, { route: PagesRoute.Home() })

      yield* play.expect(HtmlLocator.role('status')).toHaveText('API status: ok')
      yield* play.expect(notice).toBeAbsent()
    }).pipe(
      Effect.provide(WebHostTest),
      Effect.provideService(FetchHttpClient.Fetch, buildFetch(answerOk)),
    ),
  )

  it.effect('says a lost api in a notice that goes by itself, and the status as unavailable', () =>
    Effect.gen(function* () {
      const play = yield* HtmlPlay.make(Root, { route: PagesRoute.Home() })

      yield* TestClock.adjust('9999 millis')
      yield* play.expect(notice).toHaveCount(1)
      yield* TestClock.adjust('1 millis')

      yield* play.expect(notice).toBeAbsent()
      yield* play.expect(HtmlLocator.role('status')).toHaveText('API status: unavailable')
    }).pipe(
      Effect.provide(WebHostTest),
      Effect.provideService(FetchHttpClient.Fetch, buildFetch(answerDown)),
    ),
  )

  it.effect('does not bring back at the next failure a notice the user closed', () =>
    Effect.gen(function* () {
      const api = yield* ApiClient
      const play = yield* HtmlPlay.make(Pages, { route: PagesRoute.Home() })
      yield* play.click(HtmlLocator.role('button', { name: 'Dismiss' }))
      yield* play.expect(notice).toBeAbsent()

      yield* Effect.exit(api.health.get())

      yield* play.expect(notice).toBeAbsent()
    }).pipe(
      Effect.provide(PagesServicesTest),
      Effect.provideService(FetchHttpClient.Fetch, buildFetch(answerDown)),
    ),
  )

  it.effect('takes the notice away once the api answers', () =>
    Effect.gen(function* () {
      const api = yield* ApiClient
      const play = yield* HtmlPlay.make(Pages, { route: PagesRoute.Home() })
      yield* play.expect(notice).toExist()

      yield* Effect.exit(api.health.get())

      yield* play.expect(notice).toBeAbsent()
    }).pipe(
      Effect.provide(PagesServicesTest),
      Effect.provideService(
        FetchHttpClient.Fetch,
        // The page's health check and its recognition, then the case's own call.
        buildFetchInTurn([answerDown, answerDown, answerOk]),
      ),
    ),
  )
})
