import { afterEach, assert, describe, it, vi } from '@effect/vitest'
import { Effect } from 'effect'
import { FetchHttpClient } from 'effect/http'

import { buildFetch } from '#testing/fetch.test-fake'
import { ApiClient } from '#web/shared/api.client'

afterEach(() => {
  vi.unstubAllGlobals()
})

describe('ApiClient', () => {
  it.effect("calls the api under `/api` on the page's own origin", () =>
    Effect.gen(function* () {
      vi.stubGlobal('location', new URL('https://web.test/chats/1'))
      const requested: Array<string> = []
      const recordingFetch = buildFetch(async (input) => {
        requested.push(new Request(input).url)
        return Response.json({ status: 'ok' })
      })

      const api = yield* ApiClient
      yield* api.health.get().pipe(Effect.provideService(FetchHttpClient.Fetch, recordingFetch))

      assert.deepStrictEqual(requested, ['https://web.test/api/health'])
    }).pipe(Effect.provide(ApiClient.layer)),
  )
})
