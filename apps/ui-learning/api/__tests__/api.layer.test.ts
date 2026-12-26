import { assert, describe, it } from '@effect/vitest'
import { Array as Arr, Effect, Fiber, Layer, Option } from 'effect'
import { HttpClient, HttpClientRequest } from 'effect/http'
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

  it.effect('takes an ask, and answers with it when the chat is read next', () =>
    Effect.gen(function* () {
      const { chats } = yield* ApiClient
      const params = { chatId: 'c1' } as const
      yield* answered(chats.ask({ params, payload: { text: 'Hi' } }))

      const chat = yield* answered(chats.get({ params }))

      assert.deepStrictEqual(Arr.last(chat.runs), Option.some({ ask: 'Hi', reply: Option.none() }))
    }).pipe(Effect.provide(ApiTest)),
  )

  // Past the client, which refuses by the same schema: this is a caller that is not the page.
  it.effect.each([
    { name: 'an empty ask', text: '' },
    { name: 'an ask of spaces', text: '  ' },
  ])('answers $name with a 400', ({ text }) =>
    Effect.gen(function* () {
      const client = yield* HttpClient.HttpClient

      const response = yield* answered(
        client.execute(
          HttpClientRequest.post('http://api.test/chats/c1/messages').pipe(
            HttpClientRequest.bodyJsonUnsafe({ text }),
          ),
        ),
      )

      assert.strictEqual(response.status, 400)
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
