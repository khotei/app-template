import { assert, describe, it } from '@effect/vitest'
import { Array as Arr, Effect, Fiber, Layer, Option } from 'effect'
import { HttpClient } from 'effect/http'
import { TestClock } from 'effect/testing'

import { ApiClient } from '#ui-learning/api/api.client'
import { PageHttpClientLayer } from '#ui-learning/api/api.layer'

const ApiTest = ApiClient.layer.pipe(Layer.provideMerge(PageHttpClientLayer))

// The api answers 400 ms later on the test's clock, so the clock moves while the call waits.
const answered = Effect.fnUntraced(function* <A, E, R>(call: Effect.Effect<A, E, R>) {
  const fiber = yield* Effect.forkChild(call)
  yield* TestClock.adjust('400 millis')
  return yield* Fiber.join(fiber)
})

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

  it.effect('takes an ask, and has its reply 3 seconds later', () =>
    Effect.gen(function* () {
      const { chats } = yield* ApiClient
      const params = { chatId: 'c1' } as const
      yield* answered(chats.ask({ params, payload: { text: 'Hi' } }))

      const waiting = yield* answered(chats.get({ params }))
      yield* TestClock.adjust('3 seconds')
      const replied = yield* answered(chats.get({ params }))

      assert.deepStrictEqual(
        Arr.last(waiting.runs),
        Option.some({ ask: 'Hi', reply: Option.none() }),
      )
      assert.deepStrictEqual(
        Arr.last(replied.runs),
        Option.some({ ask: 'Hi', reply: Option.some('A reply to "Hi"') }),
      )
    }).pipe(Effect.provide(ApiTest)),
  )

  it.effect('answers an ask with a 409 while the assistant is at work on the last one', () =>
    Effect.gen(function* () {
      const { chats } = yield* ApiClient

      const response = yield* answered(
        chats.ask({
          params: { chatId: 'c3' },
          payload: { text: 'Hi' },
          responseMode: 'response-only',
        }),
      )

      const body = yield* response.json
      assert.deepStrictEqual(
        { body, status: response.status },
        { body: { _tag: 'RunActiveError', chatId: 'c3' }, status: 409 },
      )
    }).pipe(Effect.provide(ApiTest)),
  )
})
