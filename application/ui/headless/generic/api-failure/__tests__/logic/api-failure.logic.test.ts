import { assert, describe, it } from '@effect/vitest'
import { Effect, Fiber, Option, Stream } from 'effect'

import { ApiClientEvent, ApiClientEvents } from '#api-client'
import { ApiFailure, ApiFailurePolicy } from '#headless/api-failure/logic/api-failure.logic'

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
    const fail = (status: number) =>
      ApiClientEvent.RequestFailed({
        method: 'GET',
        status: Option.some(status),
        url: 'http://api.test/health',
      })

    const lost = (event: ApiClientEvent) => ({ event, kind: 'lost' })
    const userUnknown = (event: ApiClientEvent) => ({ event, kind: 'user unknown' })

    it.effect.each([
      {
        expected: [lost(fail(503)), userUnknown(fail(401))],
        handlers: { lost, userUnknown },
        name: 'both kinds',
      },
      { expected: [lost(fail(503)), lost(fail(500))], handlers: { lost }, name: 'a loss alone' },
      {
        expected: [userUnknown(fail(401)), userUnknown(fail(401))],
        handlers: { userUnknown },
        name: 'an unknown user alone',
      },
    ])('gives what the handlers of $name make of the event', ({ expected, handlers }) =>
      Effect.gen(function* () {
        const events = yield* ApiClientEvents
        const heard = yield* ApiFailure.on(handlers).stream.pipe(
          Stream.take(2),
          Stream.runCollect,
          Effect.forkChild({ startImmediately: true }),
        )

        yield* Effect.forEach([403, 503, 401, 500, 401], (status) => events.publish(fail(status)), {
          concurrency: 1,
        })

        assert.deepStrictEqual(yield* Fiber.join(heard), expected)
      }).pipe(Effect.provide(ApiClientEvents.layer)),
    )
  })
})
