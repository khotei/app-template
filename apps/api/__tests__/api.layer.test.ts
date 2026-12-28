import { assert, describe, it } from '@effect/vitest'
import { ConfigProvider, Effect, Layer } from 'effect'
import { HttpClient, HttpClientRequest } from 'effect/http'

import { WebCorsLayer } from '#api/api.layer'
import { layerApiServerTest, layerApiTest, unrecognised } from '#testing/api.test-layer'

/** The web's origin on a tree's stage, which is not the api's. */
const origin = 'http://localhost:3001'

/** The api as a process serves it to the web's page, which is on another origin. */
const ApiOfWebOriginTest = layerApiServerTest(
  { identity: unrecognised },
  {
    cors: WebCorsLayer.pipe(
      Layer.provide(ConfigProvider.layer(ConfigProvider.fromUnknown({ WEB_ORIGIN: origin }))),
    ),
  },
)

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

describe('WebCorsLayer', () => {
  it.effect.each([
    { caller: origin, name: "the web's own" },
    { caller: 'http://elsewhere.test', name: 'another' },
  ])("names the web's origin alone to a call from $name", ({ caller }) =>
    Effect.gen(function* () {
      const http = yield* HttpClient.HttpClient

      const response = yield* http.get('/health', { headers: { origin: caller } })

      assert.strictEqual(response.headers['access-control-allow-origin'], origin)
      assert.strictEqual(response.headers['access-control-allow-credentials'], 'true')
    }).pipe(Effect.provide(ApiOfWebOriginTest)),
  )

  it.effect('answers the preflight of a call that needs an identity, which carries no cookie', () =>
    Effect.gen(function* () {
      const http = yield* HttpClient.HttpClient
      // What a call of the page adds past a plain form's headers: a JSON body's type, the trace's, its own mark.
      const headers = 'b3,content-type,traceparent,x-requested-with'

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
      assert.strictEqual(response.headers['access-control-allow-origin'], origin)
      assert.strictEqual(response.headers['access-control-allow-credentials'], 'true')
      assert.strictEqual(response.headers['access-control-allow-headers'], headers)
      assert.include(response.headers['access-control-allow-methods'], 'POST')
    }).pipe(Effect.provide(ApiOfWebOriginTest)),
  )
})
