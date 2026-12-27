import { assert, describe, it } from '@effect/vitest'
import { Effect, Layer } from 'effect'
import {
  HttpClient,
  HttpClientError,
  type HttpClientRequest,
  HttpClientResponse,
} from 'effect/http'

import { ApiFailure } from '#kernel/api/api-failure'
import { ApiClient } from '#kernel/api/api.client'
import type { ApiError } from '#kernel/api/api.model'

type Answer = Effect.Effect<Response, HttpClientError.HttpClientError>

/** The failure health's call ends in, as `toApiError` says it, over an api that gives `answer`. */
const failHealth = (answer: (request: HttpClientRequest.HttpClientRequest) => Answer) =>
  Effect.gen(function* () {
    const api = yield* ApiClient

    return yield* api.health.get().pipe(
      Effect.catchTag(ApiFailure.tags, (failure) => ApiFailure.toApiError(failure)),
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
      name: 'an api that is not reached is unavailable',
      reason: 'unavailable',
    },
    {
      answer: () => Effect.succeed(new Response('down', { status: 503 })),
      name: 'an answer of a status the contract does not declare is unavailable',
      reason: 'unavailable',
    },
    {
      answer: () =>
        Effect.succeed(Response.json({ _tag: 'RequestInvalidError', issues: [] }, { status: 400 })),
      name: 'a refusal of the request is refused',
      reason: 'refused',
    },
    {
      answer: () => Effect.succeed(Response.json({ status: 'busy' })),
      name: 'an answer of another shape is unexpected',
      reason: 'unexpected',
    },
    {
      answer: () =>
        Effect.succeed(new Response('<html>', { headers: { 'content-type': 'application/json' } })),
      name: 'an answer that is no JSON is unexpected',
      reason: 'unexpected',
    },
  ])('$name', ({ answer, reason }) =>
    Effect.gen(function* () {
      const error = yield* failHealth(answer)

      assert.strictEqual(error.reason, reason)
    }),
  )
})
