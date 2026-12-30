import { assert, describe, it } from '@effect/vitest'
import { Effect, Fiber, Layer, Option, Stream } from 'effect'
import { HttpClient, HttpClientError, HttpClientResponse } from 'effect/http'

import { ApiClientEvent, ApiClientEvents } from '#api-client/api-client-events.service'
import { ApiClient } from '#api-client/api.client'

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
        yield* events.publish(ApiClientEvent.RequestFailed({ ...request, status: Option.none() }))

        const heard = yield* events.subscribe.pipe(Stream.take(1), Stream.runCollect)

        assert.deepStrictEqual(heard, [
          ApiClientEvent.RequestFailed({ ...request, status: Option.none() }),
        ])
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
      expected: ApiClientEvent.RequestFailed({ ...request, status: Option.some(400) }),
      name: 'publishes a failure with its status at a 400',
    },
    {
      answer: unreached,
      expected: ApiClientEvent.RequestFailed({ ...request, status: Option.none() }),
      name: 'publishes a failure with no status unreached',
    },
  ])('$name, once the request is sent', ({ answer, expected }) =>
    Effect.gen(function* () {
      const api = yield* ApiClient
      const { subscribe } = yield* ApiClientEvents
      const heard = yield* subscribe.pipe(
        Stream.take(2),
        Stream.runCollect,
        Effect.forkChild({ startImmediately: true }),
      )

      yield* Effect.exit(api.health.get())

      assert.deepStrictEqual(yield* Fiber.join(heard), [
        ApiClientEvent.RequestSent(request),
        expected,
      ])
    }).pipe(Effect.provide(buildApiClientTest(answer))),
  )

  it.effect('publishes no outcome for a call interrupted before its answer', () =>
    Effect.gen(function* () {
      const api = yield* ApiClient
      const events = yield* ApiClientEvents
      const call = yield* Effect.forkChild(api.health.get(), { startImmediately: true })

      yield* Fiber.interrupt(call)

      const next = ApiClientEvent.RequestSucceeded(request)
      const heard = yield* events.subscribe.pipe(
        Stream.take(2),
        Stream.runCollect,
        Effect.forkChild({ startImmediately: true }),
      )
      yield* events.publish(next)
      assert.deepStrictEqual(yield* Fiber.join(heard), [ApiClientEvent.RequestSent(request), next])
    }).pipe(Effect.provide(buildApiClientTest(unanswered))),
  )
})
