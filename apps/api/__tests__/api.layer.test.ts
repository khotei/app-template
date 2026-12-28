import { assert, describe, it } from '@effect/vitest'
import { Effect } from 'effect'
import { HttpClient } from 'effect/http'

import { layerApiTest, unrecognised } from '#testing/api.test-layer'

/** The web's origin on a tree's stage, which is not the api's. */
const origin = 'http://localhost:3001'

describe('ApiRoutesLayer', () => {
  it.effect.each(['/health', '/identity', '/nowhere'])(
    'lets no cache store what %s answers',
    (path) =>
      Effect.gen(function* () {
        const http = yield* HttpClient.HttpClient

        const response = yield* http.get(path)

        assert.strictEqual(response.headers['cache-control'], 'no-store')
      }).pipe(Effect.provide(layerApiTest({ identity: unrecognised }))),
  )

  it.effect('lets no other origin read an answer where the page is on its own', () =>
    Effect.gen(function* () {
      const http = yield* HttpClient.HttpClient

      const response = yield* http.get('/health', { headers: { origin } })

      assert.strictEqual(response.status, 200)
      assert.notProperty(response.headers, 'access-control-allow-origin')
    }).pipe(Effect.provide(layerApiTest())),
  )
})
