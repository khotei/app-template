import { assert, describe, it } from '@effect/vitest'
import { Effect, Layer } from 'effect'
import { HttpClient, HttpClientRequest } from 'effect/http'

import { answered } from '#testing/api/api-call.test-util'
import { share } from '#testing/api/share.test-fixture'
import { ApiClient } from '#ui-learning/api/api.client'
import { PageHttpClientLayer } from '#ui-learning/api/api.layer'

const ApiTest = ApiClient.layer.pipe(Layer.provideMerge(PageHttpClientLayer))

const sendShare = Effect.gen(function* () {
  const { shares } = yield* ApiClient
  const response = yield* answered(shares.share({ payload: share, responseMode: 'response-only' }))
  return { body: yield* response.json, status: response.status }
})

describe('ShareHandler', () => {
  it.effect('answers a second share of one address with a 409', () =>
    Effect.gen(function* () {
      const first = yield* sendShare

      const second = yield* sendShare

      assert.deepStrictEqual(first, { body: share, status: 200 })
      assert.deepStrictEqual(second, {
        body: { _tag: 'AddressTakenError', address: 'layer-notes' },
        status: 409,
      })
    }).pipe(Effect.provide(ApiTest)),
  )

  // Past the client, which refuses by the same schemas: this is a caller that is not the page.
  it.effect.each([
    {
      name: 'a share with a title of spaces',
      request: HttpClientRequest.post('http://api.test/shares').pipe(
        HttpClientRequest.bodyJsonUnsafe({ ...share, title: '  ' }),
      ),
    },
    {
      name: 'a share at the address "ab"',
      request: HttpClientRequest.post('http://api.test/shares').pipe(
        HttpClientRequest.bodyJsonUnsafe({ ...share, address: 'ab' }),
      ),
    },
    {
      name: 'a check of the address "ab"',
      request: HttpClientRequest.get('http://api.test/shares/ab/taken'),
    },
  ])('answers $name with a 400', ({ request }) =>
    Effect.gen(function* () {
      const client = yield* HttpClient.HttpClient

      const response = yield* answered(client.execute(request))

      assert.strictEqual(response.status, 400)
    }).pipe(Effect.provide(ApiTest)),
  )
})
