import { assert, describe, it } from '@effect/vitest'
import { Effect, Fiber, Layer, PubSub } from 'effect'
import { FetchHttpClient, HttpClient } from 'effect/http'

import { ApiOutcomes } from '@app-template/ui-kernel/api'

import { ApiHttpClientLayer } from '#app/infra/api-http-client.layer'
import { buildFetchInTurn } from '#testing/fetch.test-fake'

const apiUrl = 'http://api.test'

const answerWith = (status: number) => async () => new Response(null, { status })
const refuseConnection = () => Promise.reject(new TypeError('Failed to fetch'))

const ApiHttpClientTest = ApiHttpClientLayer.pipe(Layer.provideMerge(ApiOutcomes.layer))

describe('ApiHttpClientLayer', () => {
  it.effect.each<{
    answers: ReadonlyArray<() => Promise<Response>>
    expected: ReadonlyArray<'answered' | 'lost'>
    name: string
  }>([
    { answers: [answerWith(500)], expected: ['lost'], name: 'publishes a loss at a 500' },
    { answers: [answerWith(499)], expected: ['answered'], name: 'publishes an answer at a 499' },
    { answers: [refuseConnection], expected: ['lost'], name: 'publishes a loss unreached' },
    {
      answers: [answerWith(500), answerWith(499), refuseConnection],
      expected: ['lost', 'answered', 'lost'],
      name: 'publishes the outcome of each call, in order',
    },
  ])('$name', ({ answers, expected }) =>
    Effect.gen(function* () {
      const http = yield* HttpClient.HttpClient
      const outcomes = yield* PubSub.subscribe(yield* ApiOutcomes)

      yield* Effect.forEach(answers, () => Effect.exit(http.get(apiUrl)), { concurrency: 1 })

      assert.deepStrictEqual(yield* PubSub.takeUpTo(outcomes, 10), expected)
    }).pipe(
      Effect.provide(ApiHttpClientTest),
      Effect.provideService(FetchHttpClient.Fetch, buildFetchInTurn(answers)),
    ),
  )

  it.effect('publishes nothing for a call interrupted before its answer', () =>
    Effect.gen(function* () {
      const http = yield* HttpClient.HttpClient
      const outcomes = yield* PubSub.subscribe(yield* ApiOutcomes)

      const call = yield* Effect.forkChild(http.get(apiUrl), { startImmediately: true })
      yield* Fiber.interrupt(call)

      assert.deepStrictEqual(yield* PubSub.takeUpTo(outcomes, 10), [])
    }).pipe(
      Effect.provide(ApiHttpClientTest),
      Effect.provideService(
        FetchHttpClient.Fetch,
        buildFetchInTurn([() => Promise.withResolvers<Response>().promise]),
      ),
    ),
  )
})
