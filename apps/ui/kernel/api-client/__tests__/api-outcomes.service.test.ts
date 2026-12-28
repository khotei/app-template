import { assert, describe, it } from '@effect/vitest'
import { Effect, Fiber, Layer, PubSub } from 'effect'
import { HttpClient, HttpClientError, HttpClientResponse } from 'effect/http'

import { ApiOutcomes } from '#kernel/api-client/api-outcomes.service'
import { ApiClient } from '#kernel/api-client/api.client'

const unreached = 'unreached'
const unanswered = 'unanswered'

type Answer = number | typeof unanswered | typeof unreached

/** The api's client that publishes its outcomes, its calls answered by `answers` in turn. */
const buildApiClientTest = (answers: ReadonlyArray<Answer>) => {
  const rest = [...answers]

  return Layer.unwrap(
    Effect.map(ApiOutcomes, (outcomes) =>
      ApiClient.layer({
        baseUrl: 'http://api.test',
        transformClient: ApiOutcomes.publishTo(outcomes),
      }),
    ),
  ).pipe(
    Layer.provide(
      Layer.succeed(
        HttpClient.HttpClient,
        HttpClient.make((request) => {
          const answer = rest.shift() ?? unanswered
          if (answer === unanswered) return Effect.never
          if (answer === unreached) {
            return Effect.fail(
              new HttpClientError.HttpClientError({
                reason: new HttpClientError.TransportError({ request }),
              }),
            )
          }
          return Effect.succeed(
            HttpClientResponse.fromWeb(request, new Response(null, { status: answer })),
          )
        }),
      ),
    ),
    Layer.provideMerge(ApiOutcomes.layer),
  )
}

describe('ApiOutcomes.publishTo', () => {
  it.effect.each<{
    answers: ReadonlyArray<Answer>
    expected: ReadonlyArray<'answered' | 'lost'>
    name: string
  }>([
    { answers: [500], expected: ['lost'], name: 'publishes a loss at a 500' },
    { answers: [499], expected: ['answered'], name: 'publishes an answer at a 499' },
    { answers: [unreached], expected: ['lost'], name: 'publishes a loss unreached' },
    {
      answers: [500, 499, unreached],
      expected: ['lost', 'answered', 'lost'],
      name: 'publishes the outcome of each call, in order',
    },
  ])('$name', ({ answers, expected }) =>
    Effect.gen(function* () {
      const api = yield* ApiClient
      const outcomes = yield* PubSub.subscribe(yield* ApiOutcomes)

      yield* Effect.forEach(answers, () => Effect.exit(api.health.get()), { concurrency: 1 })

      assert.deepStrictEqual(yield* PubSub.takeUpTo(outcomes, 10), expected)
    }).pipe(Effect.provide(buildApiClientTest(answers))),
  )

  it.effect('publishes nothing for a call interrupted before its answer', () =>
    Effect.gen(function* () {
      const api = yield* ApiClient
      const outcomes = yield* PubSub.subscribe(yield* ApiOutcomes)

      const call = yield* Effect.forkChild(api.health.get(), { startImmediately: true })
      yield* Fiber.interrupt(call)

      assert.deepStrictEqual(yield* PubSub.takeUpTo(outcomes, 10), [])
    }).pipe(Effect.provide(buildApiClientTest([unanswered]))),
  )
})
