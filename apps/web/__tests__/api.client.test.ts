import { afterEach, assert, describe, it, vi } from '@effect/vitest'
import { Effect } from 'effect'

import { ApiClient } from '#web/shared/api.client'

afterEach(() => {
  vi.unstubAllGlobals()
})

describe('ApiClient', () => {
  it.effect("calls the api under `/api` on the page's own origin", () =>
    Effect.gen(function* () {
      vi.stubGlobal('location', new URL('https://web.test/chats/1'))
      const requested: Array<string> = []
      vi.stubGlobal('fetch', async (input: RequestInfo | URL) => {
        requested.push(String(input))
        return Response.json({ status: 'ok' })
      })

      const api = yield* ApiClient
      yield* api.health.get()

      assert.deepStrictEqual(requested, ['https://web.test/api/health'])
    }).pipe(Effect.provide(ApiClient.layer)),
  )
})
