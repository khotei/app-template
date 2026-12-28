import { assert, describe, it } from '@effect/vitest'
import { ConfigProvider, Effect, Layer } from 'effect'
import { FetchHttpClient } from 'effect/http'

import { ApiClient } from '@app-template/ui-kernel/api-client'

import { RootLayer } from '#app/bootstrap/root.layer'

describe('RootLayer', () => {
  it.effect("calls the api at the address the stack hands the web, with the user's cookie", () =>
    Effect.gen(function* () {
      const requested: Array<{ credentials: string | undefined; url: string }> = []
      const recordingFetch = Object.assign(
        async (input: RequestInfo | URL, init?: RequestInit) => {
          requested.push({ credentials: init?.credentials, url: new Request(input).url })
          return Response.json({ status: 'ok' })
        },
        // Bun types `fetch` with a `preconnect`, which no client calls.
        { preconnect: () => {} },
      )

      const { health } = yield* ApiClient
      yield* health.get().pipe(Effect.provideService(FetchHttpClient.Fetch, recordingFetch))

      assert.deepStrictEqual(requested, [
        { credentials: 'include', url: 'http://api.test:3000/health' },
      ])
    }).pipe(
      Effect.provide(
        RootLayer.pipe(
          Layer.provide(
            ConfigProvider.layer(
              ConfigProvider.fromUnknown({ VITE_API_URL: 'http://api.test:3000' }),
            ),
          ),
        ),
      ),
    ),
  )
})
