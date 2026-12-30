import { assert, describe, it } from '@effect/vitest'
import { Effect, Fiber, Option, Stream } from 'effect'

import { ApiClientEvent, ApiClientEvents } from '#api-client'
import {
  ApiFailure,
  ApiFailureEvent,
  ApiFailurePolicy,
} from '#headless/api-failure/logic/api-failure.logic'

describe('ApiFailurePolicy', () => {
  describe('isLost', () => {
    it.each<{ expected: boolean; name: string; status: Option.Option<number> }>([
      { expected: true, name: 'an api not reached', status: Option.none() },
      { expected: true, name: 'a 500', status: Option.some(500) },
      { expected: false, name: 'a 499', status: Option.some(499) },
    ])('is $expected at $name', ({ expected, status }) => {
      assert.strictEqual(ApiFailurePolicy.isLost({ status }), expected)
    })
  })

  describe('isUserUnknown', () => {
    it.each<{ expected: boolean; name: string; status: Option.Option<number> }>([
      { expected: true, name: 'a 401', status: Option.some(401) },
      { expected: false, name: 'a 403', status: Option.some(403) },
      { expected: false, name: 'an api not reached', status: Option.none() },
    ])('is $expected at $name', ({ expected, status }) => {
      assert.strictEqual(ApiFailurePolicy.isUserUnknown({ status }), expected)
    })
  })
})

describe('ApiFailure', () => {
  describe('on', () => {
    it.effect(
      'gives what the handler makes of a loss and of an unknown user, and of no other',
      () =>
        Effect.gen(function* () {
          const request = { method: 'GET', url: 'http://api.test/health' }
          const failures = [403, 503, 404, 401].map((status) => ({
            ...request,
            status: Option.some(status),
          }))
          const events = yield* ApiClientEvents
          const heard = yield* ApiFailure.on((event) => [event]).stream.pipe(
            Stream.take(2),
            Stream.runCollect,
            Effect.forkChild({ startImmediately: true }),
          )

          yield* Effect.forEach(
            failures,
            (failure) => events.publish(ApiClientEvent.RequestFailed(failure)),
            { concurrency: 1 },
          )

          assert.deepStrictEqual(yield* Fiber.join(heard), [
            [ApiFailureEvent.LostApi({ ...request, status: Option.some(503) })],
            [ApiFailureEvent.LostIdentity({ ...request, status: Option.some(401) })],
          ])
        }).pipe(Effect.provide(ApiClientEvents.layer)),
    )
  })
})
