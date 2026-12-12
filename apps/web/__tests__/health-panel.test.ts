import { afterEach, assert, describe, it, vi } from '@effect/vitest'
import { Effect } from 'effect'
import { FetchHttpClient } from 'effect/http'
import { TestHost } from 'effect/ui/testing'

import { buildFetch } from '#testing/fetch.test-fake'
import { HealthPanel } from '#web/features/health/health-panel'

afterEach(() => {
  vi.unstubAllGlobals()
})

describe('HealthPanel', () => {
  it.effect.each([
    {
      name: 'the status the api answers',
      answer: () => Response.json({ status: 'ok' }),
      text: 'API status: ok',
    },
    {
      name: 'that the api refused the check',
      answer: () => Response.json({ _tag: 'RequestInvalidError', issues: [] }, { status: 400 }),
      text: 'API status unknown: the api refused the health check.',
    },
    {
      name: 'that the api answered with an error',
      answer: () => new Response('down', { status: 503 }),
      text: 'API unavailable: it could not be reached or answered with an error.',
    },
    {
      name: 'that the answer had an unexpected shape',
      answer: () => Response.json({ status: 'busy' }),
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
