import { afterEach, assert, describe, it, vi } from '@effect/vitest'
import { Effect } from 'effect'
import { TestHost } from 'effect/ui/testing'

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
      vi.stubGlobal('fetch', async () => answer())

      const root = yield* TestHost.mount(HealthPanel, {})
      yield* TestHost.settle

      assert.strictEqual(root.text(), text)
    }).pipe(Effect.provide(TestHost.layer())),
  )
})
