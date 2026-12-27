import { assert, describe, it } from '@effect/vitest'
import { Effect, Layer, Schema } from 'effect'
import {
  HttpClient,
  HttpClientError,
  type HttpClientRequest,
  HttpClientResponse,
} from 'effect/http'

import { ApiFailure } from '#kernel/api/api-failure'
import { ApiClient } from '#kernel/api/api.client'
import { ApiError } from '#kernel/api/api.model'

type Answer = Effect.Effect<Response, HttpClientError.HttpClientError>

const encodeApiError = Schema.encodeSync(ApiError)

/** What health's call ends in over an api that gives `answer`, and what `toApiError` makes of it. */
const failHealth = (answer: (request: HttpClientRequest.HttpClientRequest) => Answer) =>
  Effect.gen(function* () {
    const api = yield* ApiClient

    return yield* api.health.get().pipe(
      Effect.catchTag(ApiFailure.tags, (failure) =>
        Effect.fail({ error: ApiFailure.toApiError(failure), failure }),
      ),
      Effect.flip,
    )
  }).pipe(
    Effect.provide(
      ApiClient.layer({ baseUrl: 'https://api.test' }).pipe(
        Layer.provide(
          Layer.succeed(
            HttpClient.HttpClient,
            HttpClient.make((request) =>
              answer(request).pipe(
                Effect.map((response) => HttpClientResponse.fromWeb(request, response)),
              ),
            ),
          ),
        ),
      ),
    ),
  )

describe('ApiFailure.toApiError', () => {
  it.effect.each<{
    answer: (request: HttpClientRequest.HttpClientRequest) => Answer
    name: string
    reason: ApiError['reason']
  }>([
    {
      answer: (request) =>
        Effect.fail(
          new HttpClientError.HttpClientError({
            reason: new HttpClientError.TransportError({ request }),
          }),
        ),
      name: 'an api that is not reached',
      reason: 'unavailable',
    },
    {
      answer: () => Effect.succeed(new Response('down', { status: 503 })),
      name: 'a status the contract does not declare',
      reason: 'unavailable',
    },
    {
      answer: () => Effect.succeed(Response.json({ status: 'busy' })),
      name: 'an answer of another shape',
      reason: 'unexpected',
    },
    {
      answer: () =>
        Effect.succeed(new Response('<html>', { headers: { 'content-type': 'application/json' } })),
      name: 'an answer that is no JSON',
      reason: 'unexpected',
    },
  ])("$name is $reason, with the client's own message", ({ answer, reason }) =>
    Effect.gen(function* () {
      const { error, failure } = yield* failHealth(answer)

      assert.deepStrictEqual(
        encodeApiError(error),
        encodeApiError(new ApiError({ message: failure.message, reason })),
      )
    }),
  )

  it.effect.each([
    {
      issues: [
        { message: 'Expected a string with a non-whitespace character', path: ['message', 'text'] },
        { message: 'Missing key', path: ['title'] },
      ],
      message:
        'the api refused the request (message.text: Expected a string with a non-whitespace character; title: Missing key)',
      name: 'of two fields, one nested,',
    },
    {
      issues: [{ message: 'Expected a valid JSON body', path: [] }],
      message: 'the api refused the request (Expected a valid JSON body)',
      name: 'of the whole body',
    },
    { issues: [], message: 'the api refused the request', name: 'that lists no issue' },
  ])('a refusal $name is refused, its message saying what was', ({ issues, message }) =>
    Effect.gen(function* () {
      const { error } = yield* failHealth(() =>
        Effect.succeed(Response.json({ _tag: 'RequestInvalidError', issues }, { status: 400 })),
      )

      assert.deepStrictEqual(
        encodeApiError(error),
        encodeApiError(new ApiError({ message, reason: 'refused' })),
      )
    }),
  )
})
