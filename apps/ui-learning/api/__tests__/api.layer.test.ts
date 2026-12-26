import { assert, describe, it } from '@effect/vitest'
import { Effect, Fiber, Layer } from 'effect'
import { HttpClient } from 'effect/http'
import { TestClock } from 'effect/testing'

import { ApiClient } from '#ui-learning/api/api.client'
import { PageHttpClientLayer } from '#ui-learning/api/api.layer'

const ApiTest = ApiClient.layer.pipe(Layer.provideMerge(PageHttpClientLayer))

describe('PageHttpClientLayer', () => {
  it.effect('answers a request from the handlers, 400 ms later', () =>
    Effect.gen(function* () {
      const { chats } = yield* ApiClient

      const search = yield* Effect.forkChild(chats.search({ query: { title: 'Layers' } }))
      yield* TestClock.adjust('399 millis')
      assert.isUndefined(search.pollUnsafe())
      yield* TestClock.adjust('1 millis')

      const found = yield* Fiber.join(search)
      assert.deepStrictEqual(found, [{ id: 'c3', title: 'Layers' }])
    }).pipe(Effect.provide(ApiTest)),
  )

  it.effect('answers a request the api fails with a status, as a server does', () =>
    Effect.gen(function* () {
      const client = yield* HttpClient.HttpClient

      const request = yield* Effect.forkChild(client.get('http://api.test/nowhere'))
      yield* TestClock.adjust('400 millis')

      const response = yield* Fiber.join(request)
      assert.strictEqual(response.status, 404)
    }).pipe(Effect.provide(ApiTest)),
  )
})
