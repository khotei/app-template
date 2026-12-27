import { assert, describe, it } from '@effect/vitest'
import { Effect } from 'effect'
import { HttpClient } from 'effect/http'

import { layerApiTest } from '#testing/api.test-layer'

describe('health', () => {
  it.effect('GET /health is 200 with the status ok', () =>
    Effect.gen(function* () {
      const http = yield* HttpClient.HttpClient

      const response = yield* http.get('/health')

      assert.strictEqual(response.status, 200)
      assert.deepStrictEqual(yield* response.json, { status: 'ok' })
    }).pipe(Effect.provide(layerApiTest())),
  )
})
