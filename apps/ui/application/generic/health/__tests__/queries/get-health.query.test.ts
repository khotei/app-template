import { assert, describe, it } from '@effect/vitest'
import { Effect, Layer, Schema } from 'effect'
import {
  HttpClient,
  HttpClientError,
  type HttpClientRequest,
  HttpClientResponse,
} from 'effect/http'
import { Query } from 'effect/ui'

import { ApiClient, ApiError } from '@app-template/ui-kernel/api-client'

import { GetHealth } from '#health/queries/get-health.query'

type AnswerRequest = (
  request: HttpClientRequest.HttpClientRequest,
) => Effect.Effect<Response, HttpClientError.HttpClientError>

/** The error the health check ends in over an api that gives `answer`. */
const failHealth = (answer: AnswerRequest) =>
  GetHealth.get({}).pipe(
    Effect.flip,
    Effect.provide(
      Layer.merge(
        Query.layer(),
        GetHealth.layer.pipe(
          Layer.provide(ApiClient.layer({ baseUrl: 'https://api.test' })),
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
    ),
  )

describe('GetHealth', () => {
  it.effect.each<{
    answer: AnswerRequest
    name: string
    report: string
    tag: ApiError['_tag']
  }>([
    {
      answer: (request) =>
        Effect.fail(
          new HttpClientError.HttpClientError({
            reason: new HttpClientError.TransportError({ request }),
          }),
        ),
      name: 'an api that is not reached',
      report: 'Transport error',
      tag: 'HttpClientError',
    },
    {
      answer: () => Effect.succeed(new Response('down', { status: 503 })),
      name: 'a status the contract does not declare',
      report: '503',
      tag: 'HttpClientError',
    },
    {
      answer: () => Effect.succeed(Response.json({ status: 'busy' })),
      name: 'an answer of another shape',
      report: '["status"]',
      tag: 'SchemaError',
    },
    {
      answer: () =>
        Effect.succeed(new Response('<html>', { headers: { 'content-type': 'application/json' } })),
      name: 'an answer that is no JSON',
      report: 'JSON',
      tag: 'SchemaError',
    },
  ])("$name fails the check with the client's own error", ({ answer, report, tag }) =>
    Effect.gen(function* () {
      const error = yield* failHealth(answer)

      assert.strictEqual(error._tag, tag)
      assert.include(error.message, report)
    }),
  )

  it.effect('a refusal fails the check with the fields it refused', () =>
    Effect.gen(function* () {
      const issues = [{ message: 'Missing key', path: ['title'] }]

      const error = yield* failHealth(() =>
        Effect.succeed(Response.json({ _tag: 'RequestInvalidError', issues }, { status: 400 })),
      )

      assert.deepStrictEqual(yield* Schema.encodeEffect(ApiError)(error), {
        _tag: 'RequestInvalidError',
        issues,
      })
    }),
  )
})
