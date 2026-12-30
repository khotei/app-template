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
  Layer.unwrap(
    Effect.map(ApiClientEvents, (events) =>
      ApiClient.layer({
        baseUrl: 'http://api.test',
        transformClient: ApiClientEvents.publishTo(events),
      }),
    ),
  ).pipe(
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
    Layer.provideMerge(ApiClientEvents.layer),
  )

describe('ApiClientEvents', () => {
  describe('subscribe', () => {
    it.effect('gives one who listens late the last event published', () =>
      Effect.gen(function* () {
        const events = yield* ApiClientEvents
        yield* events.publish(ApiClientEvent.RequestSucceeded({ ...request, status: 200 }))
        yield* events.publish(ApiClientEvent.RequestFailed({ ...request, status: 500 }))

        const heard = yield* events.subscribe.pipe(Stream.take(1), Stream.runCollect)

        assert.deepStrictEqual(heard, [ApiClientEvent.RequestFailed({ ...request, status: 500 })])
      }).pipe(Effect.provide(ApiClientEvents.layer)),
    )
  })
})

describe('ApiClientEvents.publishTo', () => {
  it.effect.each<{ answer: Answer; expected: ApiClientEvent; name: string }>([
    {
      answer: 399,
      expected: ApiClientEvent.RequestSucceeded({ ...request, status: 399 }),
      name: 'publishes a success at a 399',
    },
    {
      answer: 400,
      expected: ApiClientEvent.RequestFailed({ ...request, status: 400 }),
      name: 'publishes a failure at a 400',
    },
    {
      answer: unreached,
      expected: ApiClientEvent.RequestFailed({ ...request, status: undefined }),
      name: 'publishes a failure with no status unreached',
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

      const next = ApiClientEvent.RequestSucceeded({ ...request, status: 200 })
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
