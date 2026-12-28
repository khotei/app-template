import { assert, describe, it } from '@effect/vitest'
import { Array as Arr, ConfigProvider, Effect, Layer, Record } from 'effect'
import { FetchHttpClient } from 'effect/http'
import { Spy, TestClock } from 'effect/testing'
import { HtmlLocator, HtmlPlay } from 'effect/ui/html/testing'
import { Locator, TestHost } from 'effect/ui/testing'

import { ApiClient } from '@app-template/ui-kernel/api'

import { Root } from '#app/bootstrap/root.component'
import { RootLayer } from '#app/bootstrap/root.layer'
import { Pages } from '#pages/pages.component'
import { PagesRoute } from '#pages/pages.route'
import { buildFetch } from '#testing/fetch.test-fake'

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

const answerOk = () => Response.json({ status: 'ok' })
const answerDown = () => new Response('down', { status: 503 })
const answerRegistered = () => Response.json(identity, { status: 201 })
const answerKnown = () => Response.json(identity)
const answerUnknown = () => Response.json({ _tag: 'IdentityUnknownError' }, { status: 401 })

/** A stub of the api: each call gives the next of its answers, the last of them from then on. */
const buildApi = (answers: Readonly<Record<string, ReadonlyArray<() => Response>>>) => {
  const rest = Record.map(answers, (given) => [...given])
  const send = Spy.make((call: string) => {
    const given = rest[call] ?? []

    return ((given.length > 1 ? given.shift() : given[0]) ?? answerDown)()
  })

  return {
    calls: Effect.sync(() => Arr.map(Spy.args(send), ([call]) => call)),
    fetch: buildFetch(async (url, init) =>
      send(`${init?.method} ${new URL(new Request(url).url).pathname}`),
    ),
  }
}

/** The answers of an api that knows the user, its health answered by `health`. */
const knownUser = (health: ReadonlyArray<() => Response>) => ({
  'GET /health': health,
  'GET /identity': [answerKnown],
  'POST /identity': [answerRegistered],
})

const status = HtmlLocator.role('status')
const alert = HtmlLocator.role('alert')
const anyNotice = HtmlLocator.role('alertdialog')

describe('Pages', () => {
  it.effect('makes the calls of the page once the api knows the user', () => {
    const { calls, fetch } = buildApi(knownUser([answerOk]))
    return Effect.gen(function* () {
      const play = yield* HtmlPlay.make(Root, { route: PagesRoute.Home() })

      yield* play.expect(status).toHaveText('API status: ok')

      assert.deepStrictEqual(yield* calls, ['POST /identity', 'GET /identity', 'GET /health'])
      yield* play.expect(anyNotice).toBeAbsent()
    }).pipe(Effect.provide(WebHostTest), Effect.provideService(FetchHttpClient.Fetch, fetch))
  })

  it.effect('draws a spinner, and calls nothing more, while the api is asked for the user', () => {
    const calls: Array<string> = []
    return Effect.gen(function* () {
      const play = yield* HtmlPlay.make(Root, { route: PagesRoute.Home() })

      yield* play.expect(HtmlLocator.role('status', { name: 'Loading…' })).toHaveCount(1)

      assert.deepStrictEqual(calls, [`${apiUrl}/identity`])
    }).pipe(
      Effect.provide(WebHostTest),
      Effect.provideService(
        FetchHttpClient.Fetch,
        buildFetch((url) => {
          calls.push(new Request(url).url)
          return Promise.withResolvers<Response>().promise
        }),
      ),
    )
  })

  it.effect('says in place of the page that the browser kept no cookie', () => {
    const { calls, fetch } = buildApi({
      'GET /identity': [answerUnknown],
      'POST /identity': [answerRegistered],
    })
    return Effect.gen(function* () {
      const play = yield* HtmlPlay.make(Root, { route: PagesRoute.Home() })

      yield* play
        .expect(alert)
        .toHaveText('Your browser blocks cookies. Allow them for this site, then reload the page.')

      assert.deepStrictEqual(yield* calls, ['POST /identity', 'GET /identity'])
      yield* play.expect(anyNotice).toBeAbsent()
      yield* play.expect(HtmlLocator.role('button')).toBeAbsent()
    }).pipe(Effect.provide(WebHostTest), Effect.provideService(FetchHttpClient.Fetch, fetch))
  })

  it.effect('draws the page once a user not recognised is, by another try', () => {
    const { fetch } = buildApi({
      ...knownUser([answerOk]),
      'POST /identity': [() => new Response('refused', { status: 400 }), answerRegistered],
    })
    return Effect.gen(function* () {
      const play = yield* HtmlPlay.make(Root, { route: PagesRoute.Home() })
      yield* play.expect(alert).toHaveText('The app could not load. Try again in a minute.')

      yield* play.click(HtmlLocator.role('button', { name: 'Try again' }))

      yield* play.expect(status).toHaveText('API status: ok')
      yield* play.expect(alert).toBeAbsent()
    }).pipe(Effect.provide(WebHostTest), Effect.provideService(FetchHttpClient.Fetch, fetch))
  })

  it.effect('says in an alert that the recognition itself broke', () =>
    Effect.gen(function* () {
      const play = yield* HtmlPlay.make(Root, { route: PagesRoute.Home() })

      yield* play.expect(alert).toHaveText('The app could not load. Try again in a minute.')
      yield* play.expect(HtmlLocator.role('button', { name: 'Try again' })).toHaveCount(1)
    }).pipe(
      Effect.provide(WebHostTest),
      Effect.provideService(
        FetchHttpClient.Fetch,
        // No `Response`, on which the client dies rather than fails.
        // @ts-expect-error -- an answer `fetch` never gives, in place of a bug of the recognition
        buildFetch(async () => null),
      ),
    ),
  )

  it.effect('says in an alert that the health check itself broke', () => {
    const { fetch } = buildApi(knownUser([answerOk]))
    return Effect.gen(function* () {
      const play = yield* HtmlPlay.make(Root, { route: PagesRoute.Home() })

      yield* play.expect(alert).toHaveText('API status unknown: the check itself failed.')
    }).pipe(
      Effect.provide(WebHostTest),
      Effect.provideService(
        FetchHttpClient.Fetch,
        buildFetch((url, init) =>
          // @ts-expect-error -- an answer `fetch` never gives, in place of a bug of the check
          new Request(url).url === `${apiUrl}/health` ? Promise.resolve(null) : fetch(url, init),
        ),
      ),
    )
  })

  it.effect(
    'says a lost api in a notice that goes by itself, and the status as unavailable',
    () => {
      const { fetch } = buildApi(knownUser([answerDown]))
      return Effect.gen(function* () {
        const play = yield* HtmlPlay.make(Root, { route: PagesRoute.Home() })

        yield* TestClock.adjust('9999 millis')
        yield* play.expect(notice).toHaveCount(1)
        yield* TestClock.adjust('1 millis')

        yield* play.expect(notice).toBeAbsent()
        yield* play.expect(status).toHaveText('API status: unavailable')
      }).pipe(Effect.provide(WebHostTest), Effect.provideService(FetchHttpClient.Fetch, fetch))
    },
  )

  it.effect('does not bring back at the next failure a notice the user closed', () => {
    const { fetch } = buildApi(knownUser([answerDown]))
    return Effect.gen(function* () {
      const api = yield* ApiClient
      const play = yield* HtmlPlay.make(Pages, { route: PagesRoute.Home() })
      yield* play.click(HtmlLocator.role('button', { name: 'Dismiss' }))
      yield* play.expect(notice).toBeAbsent()

      yield* Effect.exit(api.health.get())

      yield* play.expect(notice).toBeAbsent()
    }).pipe(Effect.provide(PagesServicesTest), Effect.provideService(FetchHttpClient.Fetch, fetch))
  })

  it.effect('takes the notice away once the api answers', () => {
    const { fetch } = buildApi(knownUser([answerDown, answerOk]))
    return Effect.gen(function* () {
      const api = yield* ApiClient
      const play = yield* HtmlPlay.make(Pages, { route: PagesRoute.Home() })
      yield* play.expect(notice).toExist()

      yield* Effect.exit(api.health.get())

      yield* play.expect(notice).toBeAbsent()
    }).pipe(Effect.provide(PagesServicesTest), Effect.provideService(FetchHttpClient.Fetch, fetch))
  })
})
