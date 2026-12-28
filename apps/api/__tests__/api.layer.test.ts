import { assert, describe, it } from '@effect/vitest'
import { Effect } from 'effect'
import { HttpClient, HttpClientRequest } from 'effect/http'

import { layerApiTest, unrecognised } from '#testing/api.test-layer'

/** The web's origin on a tree's stage, which is not the api's. */
const origin = 'http://localhost:3001'

describe('ApiRoutesLayer', () => {
  it.effect('answers a call from another origin so that a browser hands the page the answer', () =>
    Effect.gen(function* () {
      const http = yield* HttpClient.HttpClient

      const response = yield* http.get('/health', { headers: { origin } })

      assert.strictEqual(response.status, 200)
      assert.strictEqual(response.headers['access-control-allow-origin'], '*')
    }).pipe(Effect.provide(layerApiTest())),
  )

  it.effect('answers the preflight of a call that needs an identity, which carries no cookie', () =>
    Effect.gen(function* () {
      const http = yield* HttpClient.HttpClient
      // What a call of the page adds past a plain form's headers: a JSON body's type, the trace's.
      const headers = 'b3,content-type,traceparent'

      const response = yield* http.execute(
        HttpClientRequest.options('/chats', {
          headers: {
            'access-control-request-headers': headers,
            'access-control-request-method': 'POST',
            origin,
          },
        }),
      )

      assert.strictEqual(response.status, 204)
      assert.strictEqual(response.headers['access-control-allow-origin'], '*')
      assert.strictEqual(response.headers['access-control-allow-headers'], headers)
      assert.include(response.headers['access-control-allow-methods'], 'POST')
    }).pipe(Effect.provide(layerApiTest({ identity: unrecognised }))),
  )
})
