import { assert, describe, it } from '@effect/vitest'
import { ConfigProvider, Effect, Layer } from 'effect'
import { FetchHttpClient } from 'effect/http'

import { ApiClient } from '@app-template/frontend/kernel/api'

import { buildFetch } from '#testing/fetch.test-fake'
import { ApiClientLayer } from '#web/shared/api-client.layer'

describe('ApiClientLayer', () => {
  it.effect('calls the api at the address the stack hands the web', () =>
    Effect.gen(function* () {
      const requested: Array<string> = []
      const recordingFetch = buildFetch(async (input) => {
        requested.push(new Request(input).url)
        return Response.json({ status: 'ok' })
      })

      const api = yield* ApiClient
      yield* api.health.get().pipe(Effect.provideService(FetchHttpClient.Fetch, recordingFetch))

      assert.deepStrictEqual(requested, ['http://api.test:3000/health'])
    }).pipe(
      Effect.provide(
        ApiClientLayer.pipe(
          Layer.provide(FetchHttpClient.layer),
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
