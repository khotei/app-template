import { afterEach, describe, it, vi } from '@effect/vitest'
import { Effect } from 'effect'
import { FetchHttpClient } from 'effect/http'
import { HtmlLocator, HtmlPlay } from 'effect/ui/html/testing'
import { TestHost } from 'effect/ui/testing'

import { buildFetch } from '#testing/fetch.test-fake'
import { WebPage } from '#web/app/web-page'
import { WebRoute } from '#web/app/web-route'

afterEach(() => {
  vi.unstubAllGlobals()
})

// In turn, as each case stubs the global `location` and the hook removes every stub.
describe('WebPage', { concurrent: false }, () => {
  it.effect('says the status the api answers', () =>
    Effect.gen(function* () {
      vi.stubGlobal('location', new URL('https://web.test/'))

      const play = yield* HtmlPlay.make(WebPage, { route: WebRoute.Home() })

      yield* play.expect(HtmlLocator.role('status')).toHaveText('API status: ok')
    }).pipe(
      Effect.provide(TestHost.layer()),
      Effect.provideService(
        FetchHttpClient.Fetch,
        buildFetch(async () => Response.json({ status: 'ok' })),
      ),
    ),
  )

  it.effect('says in an alert that the health check itself broke', () =>
    Effect.gen(function* () {
      vi.stubGlobal('location', new URL('https://web.test/'))

      const play = yield* HtmlPlay.make(WebPage, { route: WebRoute.Home() })

      yield* play
        .expect(HtmlLocator.role('alert'))
        .toHaveText('API status unknown: the check itself failed.')
    }).pipe(
      Effect.provide(TestHost.layer()),
      Effect.provideService(
        FetchHttpClient.Fetch,
        // No `Response`, on which the client dies rather than fails.
        // @ts-expect-error -- an answer `fetch` never gives, in place of a bug of the check
        buildFetch(async () => null),
      ),
    ),
  )
})
