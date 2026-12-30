import { assert, describe, it } from '@effect/vitest'
import { Effect, Fiber, Schema, Stream } from 'effect'
import { HttpClientError } from 'effect/http'

import { RequestInvalidError } from '@app-template/api/rest'

import { ApiClientEvent, ApiClientEvents } from '#kernel/api-client/api-client-events.service'
import { ApiClient } from '#kernel/api-client/api.client'
import { ApiError } from '#kernel/api-client/api.model'
import {
  answerDown,
  answerJson,
  type ApiAnswer,
  scriptApi,
  unreached,
} from '#testing/api-client/api-client.test-fake'

const request = { method: 'GET', url: 'http://api.test/health' }

/** The error a call ends in over an api that gives `answer`. */
const failHealth = (answer: ApiAnswer) =>
  Effect.gen(function* () {
    const { health } = yield* ApiClient

    return yield* Effect.flip(health.get())
  }).pipe(Effect.provide(scriptApi({ 'GET /health': [answer] }).layer))

describe('ApiClient', () => {
  it.effect.each([
    { answer: unreached, name: 'an api not reached', reason: 'TransportError', status: undefined },
    {
      answer: answerDown,
      name: 'a status the contract does not declare',
      reason: 'DecodeError',
      status: 503,
    },
  ])('fails a call at $name by the reason and the status', ({ answer, reason, status }) =>
    Effect.gen(function* () {
      const error = yield* failHealth(answer)

      assert.instanceOf(error, HttpClientError.HttpClientError)
      assert.deepStrictEqual(
        { reason: error.reason._tag, status: error.response?.status },
        { reason, status },
      )
    }),
  )

  it.effect.each([
    { answer: answerJson({ status: 'busy' }), name: 'of another shape', report: '["status"]' },
    {
      answer: async () =>
        new Response('<html>', { headers: { 'content-type': 'application/json' } }),
      name: 'that is no JSON',
      report: 'JSON',
    },
  ])('fails a call at an answer $name as a SchemaError', ({ answer, report }) =>
    Effect.gen(function* () {
      const error = yield* failHealth(answer)

      assert.isTrue(Schema.isSchemaError(error))
      assert.include(error.message, report)
    }),
  )

  it.effect('fails a refused request with the fields the api refused', () =>
    Effect.gen(function* () {
      const refused = yield* Schema.encodeEffect(RequestInvalidError)(
        new RequestInvalidError({ issues: [{ message: 'Missing key', path: ['title'] }] }),
      )

      const error = yield* failHealth(answerJson(refused, 400))

      assert.deepStrictEqual(yield* Schema.encodeEffect(ApiError)(error), refused)
    }),
  )
})

describe('ApiClient.on', () => {
  it.effect('gives what a handler makes of its event, and skips an event with none', () =>
    Effect.gen(function* () {
      const events = yield* ApiClientEvents
      const heard = yield* ApiClient.on({
        RequestLost: ({ url }) => `lost ${url}`,
        UserUnknown: () => 'unknown',
      }).pipe(Stream.take(2), Stream.runCollect, Effect.forkChild({ startImmediately: true }))

      yield* events.publish(ApiClientEvent.RequestLost(request))
      yield* events.publish(ApiClientEvent.RequestSucceeded(request))
      yield* events.publish(ApiClientEvent.UserUnknown(request))

      assert.deepStrictEqual(yield* Fiber.join(heard), [`lost ${request.url}`, 'unknown'])
    }).pipe(Effect.provide(ApiClientEvents.layer)),
  )
})
