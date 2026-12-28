import { describe, it } from '@effect/vitest'
import { ConfigProvider, Effect, Layer } from 'effect'
import { FetchHttpClient } from 'effect/http'
import { HtmlLocator, HtmlPlay } from 'effect/ui/html/testing'
import { TestHost } from 'effect/ui/testing'

import { buildFetch } from '#testing/fetch.test-fake'
import { WebPage } from '#web/app/web-page'
import { WebRoute } from '#web/app/web-route'

/** The page's host, with the api's address, which the page's client reads. */
const WebHostTest = ConfigProvider.layer(
  ConfigProvider.fromUnknown({ VITE_API_URL: 'http://api.test' }),
).pipe(Layer.provideMerge(TestHost.layer()))

describe('WebPage', () => {
  it.effect('says the status the api answers', () =>
    Effect.gen(function* () {
      const play = yield* HtmlPlay.make(WebPage, { route: WebRoute.Home() })

      yield* play.expect(HtmlLocator.role('status')).toHaveText('API status: ok')
    }).pipe(
      Effect.provide(WebHostTest),
      Effect.provideService(
        FetchHttpClient.Fetch,
        buildFetch(async () => Response.json({ status: 'ok' })),
      ),
    ),
  )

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
})
