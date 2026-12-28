import { assert, describe, it } from '@effect/vitest'
import { ConfigProvider, Effect, Layer } from 'effect'
import { FetchHttpClient } from 'effect/http'

import { ApiClient } from '@app-template/ui-kernel/api-client'

import { RootLayer } from '#app/bootstrap/root.layer'
import { buildFetch } from '#testing/fetch.test-fake'

describe('RootLayer', () => {
  it.effect("calls the api at the address the stack hands the web, with the user's cookie", () =>
    Effect.gen(function* () {
      const requested: Array<[url: string, credentials: string | undefined]> = []
      const recordingFetch = buildFetch(async (input, init) => {
        requested.push([new Request(input).url, init?.credentials])
        return Response.json({ status: 'ok' })
      })

      const { health } = yield* ApiClient
      yield* health.get().pipe(Effect.provideService(FetchHttpClient.Fetch, recordingFetch))

      assert.deepStrictEqual(requested, [['http://api.test:3000/health', 'include']])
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
