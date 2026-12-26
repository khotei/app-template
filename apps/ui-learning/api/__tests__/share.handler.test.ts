import { assert, describe, it } from '@effect/vitest'
import { Effect, Fiber, Layer } from 'effect'
import { TestClock } from 'effect/testing'

import { ApiClient } from '#ui-learning/api/api.client'
import { PageHttpClientLayer } from '#ui-learning/api/api.layer'

const ApiTest = ApiClient.layer.pipe(Layer.provide(PageHttpClientLayer))

const share = { address: 'layer-notes', title: 'Notes on Layers' }

// The api answers 400 ms later on the test's clock, so the clock moves while the call waits.
const sendShare = Effect.gen(function* () {
  const { shares } = yield* ApiClient
  const fiber = yield* Effect.forkChild(
    shares.share({ payload: share, responseMode: 'response-only' }),
  )
  yield* TestClock.adjust('400 millis')
  const response = yield* Fiber.join(fiber)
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
})
