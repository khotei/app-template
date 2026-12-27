import { afterEach, assert, describe, it, vi } from '@effect/vitest'
import { Effect } from 'effect'
import { FetchHttpClient } from 'effect/http'
import { TestHost } from 'effect/ui/testing'

import { buildFetch } from '#testing/fetch.test-fake'
import { HealthPanel } from '#web/features/health/health-panel'

afterEach(() => {
  vi.unstubAllGlobals()
})

// In turn, as each row stubs the global `location` and the hook removes every stub.
describe('HealthPanel', { concurrent: false }, () => {
  it.effect.each([
    {
      answer: () => Response.json({ status: 'ok' }),
      name: 'the status the api answers',
      text: 'API status: ok',
    },
    {
      answer: () => Response.json({ _tag: 'RequestInvalidError', issues: [] }, { status: 400 }),
      name: 'that the api refused the check',
      text: 'API status unknown: the api refused the health check.',
    },
    {
      answer: () => new Response('down', { status: 503 }),
      name: 'that the api answered with an error',
      text: 'API unavailable: it could not be reached or answered with an error.',
    },
    {
      answer: () => Response.json({ status: 'busy' }),
      name: 'that the answer had an unexpected shape',
      text: 'API status unknown: the api answered in an unexpected shape.',
    },
  ])('shows $name', ({ answer, text }) =>
    Effect.gen(function* () {
      vi.stubGlobal('location', new URL('https://web.test/'))

      const root = yield* TestHost.mount(HealthPanel, {})
      yield* TestHost.settle

      assert.strictEqual(root.text(), text)
    }).pipe(
      Effect.provide(TestHost.layer()),
      Effect.provideService(
        FetchHttpClient.Fetch,
        buildFetch(async () => answer()),
      ),
    ),
  )
})
