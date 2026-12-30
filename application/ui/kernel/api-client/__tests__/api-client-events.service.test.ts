import { assert, describe, it } from '@effect/vitest'
import { Effect, Fiber, Layer, Stream } from 'effect'
import { HttpClient, HttpClientError, HttpClientResponse } from 'effect/http'

import { ApiClientEvent, ApiClientEvents } from '#kernel/api-client/api-client-events.service'
import { ApiClient } from '#kernel/api-client/api.client'

const request = { method: 'GET', url: 'http://api.test/health' }
const unreached = 'unreached'
const unanswered = 'unanswered'

type Answer = number | typeof unanswered | typeof unreached

/** The api's client that publishes its events, its request answered by `answer`. */
const buildApiClientTest = (answer: Answer) =>
  ApiClient.layer({ baseUrl: 'http://api.test' }).pipe(
    Layer.provide(
      Layer.succeed(
        HttpClient.HttpClient,
        HttpClient.make((sent) => {
          if (answer === unanswered) return Effect.never
          if (answer === unreached) {
            return Effect.fail(
              new HttpClientError.HttpClientError({
                reason: new HttpClientError.TransportError({ request: sent }),
              }),
            )
          }
          return Effect.succeed(
            HttpClientResponse.fromWeb(sent, new Response(null, { status: answer })),
          )
        }),
      ),
    ),
  )

describe('ApiClientEvents', () => {
  describe('subscribe', () => {
    it.effect('gives one who listens late the last event published', () =>
      Effect.gen(function* () {
        const events = yield* ApiClientEvents
        yield* events.publish(ApiClientEvent.RequestSucceeded(request))
        yield* events.publish(ApiClientEvent.RequestLost(request))

        const heard = yield* events.subscribe.pipe(Stream.take(1), Stream.runCollect)

        assert.deepStrictEqual(heard, [ApiClientEvent.RequestLost(request)])
      }).pipe(Effect.provide(ApiClientEvents.layer)),
    )
  })
})

describe('ApiClientEvents.publishTo', () => {
  it.effect.each<{ answer: Answer; expected: ApiClientEvent; name: string }>([
    {
      answer: 399,
      expected: ApiClientEvent.RequestSucceeded(request),
      name: 'publishes a success at a 399',
    },
    {
      answer: 400,
      expected: ApiClientEvent.RequestRefused({ ...request, status: 400 }),
      name: 'publishes a refusal at a 400',
    },
    {
      answer: 401,
      expected: ApiClientEvent.UserUnknown(request),
      name: 'publishes a user unknown at a 401',
    },
    {
      answer: 499,
      expected: ApiClientEvent.RequestRefused({ ...request, status: 499 }),
      name: 'publishes a refusal at a 499',
    },
    {
      answer: 500,
      expected: ApiClientEvent.RequestLost(request),
      name: 'publishes a loss at a 500',
    },
    {
      answer: unreached,
      expected: ApiClientEvent.RequestLost(request),
      name: 'publishes a loss unreached',
    },
  ])('$name', ({ answer, expected }) =>
    Effect.gen(function* () {
      const api = yield* ApiClient
      const { subscribe } = yield* ApiClientEvents

      yield* Effect.exit(api.health.get())

      const heard = yield* subscribe.pipe(Stream.take(1), Stream.runCollect)
      assert.deepStrictEqual(heard, [expected])
    }).pipe(Effect.provide(buildApiClientTest(answer))),
  )

  it.effect('publishes nothing for a call interrupted before its answer', () =>
    Effect.gen(function* () {
      const api = yield* ApiClient
      const events = yield* ApiClientEvents
      const call = yield* Effect.forkChild(api.health.get(), { startImmediately: true })

      yield* Fiber.interrupt(call)

      const next = ApiClientEvent.RequestSucceeded(request)
      const heard = yield* events.subscribe.pipe(
        Stream.take(1),
        Stream.runCollect,
        Effect.forkChild({ startImmediately: true }),
      )
      yield* events.publish(next)
      assert.deepStrictEqual(yield* Fiber.join(heard), [next])
    }).pipe(Effect.provide(buildApiClientTest(unanswered))),
  )
})
