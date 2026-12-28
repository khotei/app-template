import { describe, it } from '@effect/vitest'
import { ConfigProvider, Effect, Layer } from 'effect'
import { FetchHttpClient } from 'effect/http'
import { TestClock } from 'effect/testing'
import { Component } from 'effect/ui'
import { HtmlLocator, HtmlPlay } from 'effect/ui/html/testing'
import { Locator, TestHost } from 'effect/ui/testing'

import { ApiClient, ApiClientEvent, ApiClientEvents } from '@app-template/ui-kernel/api-client'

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

const answerOk = async () => Response.json({ status: 'ok' })
const silent = buildFetch(() => Promise.withResolvers<Response>().promise)

const lost = (path: string) =>
  ApiClientEvent.RequestFailed({ method: 'GET', status: 500, url: `${apiUrl}${path}` })
const answered = (path: string) =>
  ApiClientEvent.RequestSucceeded({ method: 'GET', status: 200, url: `${apiUrl}${path}` })
const answerDown = async () => new Response('down', { status: 503 })

describe('Pages', () => {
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
        // No `Response`, on which the client dies rather than fails.
        // @ts-expect-error -- an answer `fetch` never gives, in place of a bug of the check
        buildFetch(async () => null),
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

      yield* TestClock.adjust('4999 millis')
      yield* play.expect(notice).toHaveCount(1)
      yield* TestClock.adjust('1 millis')

      yield* play.expect(notice).toBeAbsent()
      yield* play.expect(HtmlLocator.role('status')).toHaveText('API status: unavailable')
    }).pipe(
      Effect.provide(WebHostTest),
      Effect.provideService(FetchHttpClient.Fetch, buildFetch(answerDown)),
    ),
  )

  it.effect('says a lost api at a 500', () =>
    Effect.gen(function* () {
      const play = yield* HtmlPlay.make(Root, { route: PagesRoute.Home() })

      yield* play.expect(notice).toHaveCount(1)
    }).pipe(
      Effect.provide(WebHostTest),
      Effect.provideService(
        FetchHttpClient.Fetch,
        buildFetch(async () => new Response(null, { status: 500 })),
      ),
    ),
  )

  it.effect('raises no notice at a 499, which the api itself answered', () =>
    Effect.gen(function* () {
      const play = yield* HtmlPlay.make(Root, { route: PagesRoute.Home() })

      yield* play.expect(HtmlLocator.role('status')).toHaveText('API status: unavailable')
      yield* play.expect(notice).toBeAbsent()
    }).pipe(
      Effect.provide(WebHostTest),
      Effect.provideService(
        FetchHttpClient.Fetch,
        buildFetch(async () => new Response(null, { status: 499 })),
      ),
    ),
  )

  it.effect('brings back at the next failure a notice the user closed', () =>
    Effect.gen(function* () {
      const api = yield* ApiClient
      const play = yield* HtmlPlay.make(Pages, { route: PagesRoute.Home() })
      yield* play.click(HtmlLocator.role('button', { name: 'Dismiss' }))
      yield* play.expect(notice).toBeAbsent()

      yield* Effect.exit(api.health.get())

      yield* play.expect(notice).toHaveCount(1)
    }).pipe(
      Effect.provide(PagesServicesTest),
      Effect.provideService(FetchHttpClient.Fetch, buildFetchInTurn([answerDown, answerDown])),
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
      Effect.provideService(FetchHttpClient.Fetch, buildFetchInTurn([answerDown, answerOk])),
    ),
  )

  it.effect(
    'says a lost api where the services of the page are still building as it is drawn',
    () =>
      Effect.gen(function* () {
        const SlowRoot = Component.provide(
          Pages,
          Layer.unwrap(Effect.as(Effect.sleep('10 millis'), RootLayer)),
        )
        const play = yield* HtmlPlay.make(SlowRoot, { route: PagesRoute.Home() })

        yield* TestClock.adjust('10 millis')

        yield* play.expect(notice).toHaveCount(1)
      }).pipe(
        Effect.provide(WebHostTest),
        Effect.provideService(FetchHttpClient.Fetch, buildFetch(answerDown)),
      ),
  )

  it.effect('says a loss from before the page was drawn', () =>
    Effect.gen(function* () {
      const events = yield* ApiClientEvents
      yield* events.publish(
        ApiClientEvent.RequestFailed({ method: 'GET', status: undefined, url: apiUrl }),
      )

      const play = yield* HtmlPlay.make(Pages, { route: PagesRoute.Home() })

      yield* play.expect(notice).toHaveCount(1)
    }).pipe(
      Effect.provide(PagesServicesTest),
      Effect.provideService(FetchHttpClient.Fetch, silent),
    ),
  )

  it.effect('raises the notice again at a new loss', () =>
    Effect.gen(function* () {
      const api = yield* ApiClient
      const play = yield* HtmlPlay.make(Pages, { route: PagesRoute.Home() })
      yield* Effect.exit(api.health.get())
      yield* play.expect(notice).toBeAbsent()

      yield* Effect.exit(api.health.get())

      yield* play.expect(notice).toHaveCount(1)
    }).pipe(
      Effect.provide(PagesServicesTest),
      Effect.provideService(
        FetchHttpClient.Fetch,
        buildFetchInTurn([answerDown, answerOk, answerDown]),
      ),
    ),
  )

  describe('with several requests', () => {
    it.effect('keeps the notice of one lost request when another is answered', () =>
      Effect.gen(function* () {
        const events = yield* ApiClientEvents
        const play = yield* HtmlPlay.make(Pages, { route: PagesRoute.Home() })

        yield* events.publish(lost('/broken'))
        yield* events.publish(answered('/fine'))

        yield* play.expect(notice).toHaveCount(1)
      }).pipe(
        Effect.provide(PagesServicesTest),
        Effect.provideService(FetchHttpClient.Fetch, silent),
      ),
    )

    it.effect('keeps the notice closed until the broken request fails again', () =>
      Effect.gen(function* () {
        const events = yield* ApiClientEvents
        const play = yield* HtmlPlay.make(Pages, { route: PagesRoute.Home() })
        yield* events.publish(lost('/broken'))
        yield* play.click(HtmlLocator.role('button', { name: 'Dismiss' }))
        yield* events.publish(answered('/fine'))
        yield* play.expect(notice).toBeAbsent()

        yield* events.publish(lost('/broken'))

        yield* play.expect(notice).toHaveCount(1)
      }).pipe(
        Effect.provide(PagesServicesTest),
        Effect.provideService(FetchHttpClient.Fetch, silent),
      ),
    )

    it.effect('does not bring the notice back when one of two lost requests is answered', () =>
      Effect.gen(function* () {
        const events = yield* ApiClientEvents
        const play = yield* HtmlPlay.make(Pages, { route: PagesRoute.Home() })
        yield* events.publish(lost('/one'))
        yield* events.publish(lost('/other'))
        yield* play.click(HtmlLocator.role('button', { name: 'Dismiss' }))
        yield* play.expect(notice).toBeAbsent()

        yield* events.publish(answered('/one'))

        yield* play.expect(notice).toBeAbsent()
      }).pipe(
        Effect.provide(PagesServicesTest),
        Effect.provideService(FetchHttpClient.Fetch, silent),
      ),
    )

    it.effect('raises the notice at each loss after the last one went by itself', () =>
      Effect.gen(function* () {
        const events = yield* ApiClientEvents
        const play = yield* HtmlPlay.make(Pages, { route: PagesRoute.Home() })
        yield* events.publish(lost('/once'))
        yield* play.expect(notice).toHaveCount(1)
        yield* TestClock.adjust('5 seconds')
        yield* play.expect(notice).toBeAbsent()

        yield* events.publish(lost('/later'))
        yield* play.expect(notice).toHaveCount(1)
        yield* TestClock.adjust('5 seconds')
        yield* play.expect(notice).toBeAbsent()
        yield* events.publish(lost('/once'))

        yield* play.expect(notice).toHaveCount(1)
      }).pipe(
        Effect.provide(PagesServicesTest),
        Effect.provideService(FetchHttpClient.Fetch, silent),
      ),
    )
  })
})
