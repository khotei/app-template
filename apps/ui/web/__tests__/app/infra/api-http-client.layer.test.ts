import { assert, describe, it } from '@effect/vitest'
import { Array as Arr, Effect, Fiber, Layer } from 'effect'
import { FetchHttpClient, HttpClient } from 'effect/http'
import { Spy } from 'effect/testing'
import { Toaster } from 'effect/ui/kit'

import { ApiHttpClientLayer } from '#app/infra/api-http-client.layer'
import { buildFetch, buildFetchInTurn } from '#testing/fetch.test-fake'

const apiUrl = 'http://api.test'

const answerWith = (status: number) => async () => new Response(null, { status })
const refuseConnection = () => Promise.reject(new TypeError('Failed to fetch'))

/** The client over a recorder of the notices it raises and closes, in one order. */
const recordNotices = () => {
  const post = Spy.effect((_act: 'closed' | 'raised') => Effect.void)

  return {
    layer: ApiHttpClientLayer.pipe(
      Layer.provide(
        Layer.mock(Toaster, { add: () => post('raised'), close: () => post('closed') }),
      ),
    ),
    notices: Effect.sync(() => Spy.runs(post).map(({ args: [act] }) => act)),
  }
}

describe('ApiHttpClientLayer', () => {
  it.effect.each<{
    answers: ReadonlyArray<() => Promise<Response>>
    expected: ReadonlyArray<'closed' | 'raised'>
    name: string
  }>([
    { answers: [answerWith(500)], expected: ['raised'], name: 'raises one at a 500' },
    { answers: [answerWith(499)], expected: [], name: 'raises none at a 499' },
    { answers: [refuseConnection], expected: ['raised'], name: 'raises one unreached' },
    {
      answers: [answerWith(500), refuseConnection, answerWith(503)],
      expected: ['raised'],
      name: 'raises one for one loss, however many calls fail',
    },
    {
      answers: [answerWith(500), answerWith(499), answerWith(200)],
      expected: ['raised', 'closed'],
      name: 'closes it once at the first answer below 500',
    },
    {
      answers: [answerWith(500), answerWith(200), answerWith(500)],
      expected: ['raised', 'closed', 'raised'],
      name: 'raises one again at a new loss',
    },
  ])('$name', ({ answers, expected }) => {
    const { layer, notices } = recordNotices()
    return Effect.gen(function* () {
      const http = yield* HttpClient.HttpClient

      yield* Effect.forEach(answers, () => Effect.exit(http.get(apiUrl)), { concurrency: 1 })

      assert.deepStrictEqual(yield* notices, expected)
    }).pipe(
      Effect.provide(layer),
      Effect.provideService(FetchHttpClient.Fetch, buildFetchInTurn(answers)),
    )
  })

  it.effect("sends the user's cookie with a call, though the api is another origin", () => {
    const { layer } = recordNotices()
    const fetch = Spy.make(async (_url: RequestInfo | URL, _init?: RequestInit) => new Response())
    return Effect.gen(function* () {
      const http = yield* HttpClient.HttpClient

      yield* http.get(apiUrl)

      assert.deepStrictEqual(
        Arr.map(Spy.args(fetch), ([, init]) => init?.credentials),
        ['include'],
      )
    }).pipe(Effect.provide(layer), Effect.provideService(FetchHttpClient.Fetch, buildFetch(fetch)))
  })

  it.effect('raises none for a call interrupted before its answer', () => {
    const { layer, notices } = recordNotices()
    return Effect.gen(function* () {
      const http = yield* HttpClient.HttpClient

      const call = yield* Effect.forkChild(http.get(apiUrl), { startImmediately: true })
      yield* Fiber.interrupt(call)

      assert.deepStrictEqual(yield* notices, [])
    }).pipe(
      Effect.provide(layer),
      Effect.provideService(
        FetchHttpClient.Fetch,
        buildFetchInTurn([() => Promise.withResolvers<Response>().promise]),
      ),
    )
  })
})
