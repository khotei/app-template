import { assert, describe, it } from '@effect/vitest'
import { Array as Arr, Deferred, Effect, Fiber, Layer } from 'effect'
import { HttpClient, HttpClientError, HttpClientResponse } from 'effect/http'
import { Spy } from 'effect/testing'

import { ApiClient } from '#kernel/api/api.client'

const identity = { userId: '01980000-0000-7000-8000-000000000001' }

const answers = new Map([
  ['GET /health', () => Response.json({ status: 'ok' })],
  ['GET /identity', () => Response.json(identity)],
  ['POST /identity', () => Response.json(identity, { status: 201 })],
])

/** The api's answer to `call`, after a turn in which a call made at once with it is sent too. */
const answerKnown = (call: string) =>
  Effect.fromNullishOr(answers.get(call)).pipe(
    Effect.map((answer) => answer()),
    Effect.orDie,
    Effect.tap(Effect.yieldNow),
  )

/** The client over a recorder of the calls the api is sent, each answered by `answer`. */
const recordCalls = (answer: (call: string) => Effect.Effect<Response>) => {
  const send = Spy.effect(answer)

  return {
    calls: Effect.sync(() => Arr.map(Spy.runs(send), ({ args: [call] }) => call)),
    layer: ApiClient.layer({ baseUrl: 'http://api.test' }).pipe(
      Layer.provide(
        Layer.succeed(
          HttpClient.HttpClient,
          HttpClient.make((request, url) =>
            send(`${request.method} ${url.pathname}`).pipe(
              Effect.map((response) => HttpClientResponse.fromWeb(request, response)),
            ),
          ),
        ),
      ),
    ),
  }
}

describe('ApiClient.layer', () => {
  it.effect('has the api recognise the user once, before the guarded calls made at once', () => {
    const { calls, layer } = recordCalls(answerKnown)
    return Effect.gen(function* () {
      const api = yield* ApiClient

      yield* Effect.all([api.identity.get(), api.identity.get()], { concurrency: 'unbounded' })

      assert.deepStrictEqual(yield* calls, ['POST /identity', 'GET /identity', 'GET /identity'])
    }).pipe(Effect.provide(layer))
  })

  it.effect('asks for no second recognition of a user the api knows', () => {
    const { calls, layer } = recordCalls(answerKnown)
    return Effect.gen(function* () {
      const api = yield* ApiClient
      yield* api.identity.get()

      yield* api.identity.get()

      assert.deepStrictEqual(yield* calls, ['POST /identity', 'GET /identity', 'GET /identity'])
    }).pipe(Effect.provide(layer))
  })

  it.effect('keeps a recognition going for the calls that wait beside one cancelled', () =>
    Effect.gen(function* () {
      const answered = yield* Deferred.make<void>()
      const { calls, layer } = recordCalls((call) =>
        Effect.andThen(Deferred.await(answered), answerKnown(call)),
      )
      const claims = yield* Effect.gen(function* () {
        const api = yield* ApiClient
        const cancelled = yield* Effect.forkChild(api.identity.get(), { startImmediately: true })
        const kept = yield* Effect.forkChild(api.identity.get(), { startImmediately: true })

        yield* Fiber.interrupt(cancelled)
        yield* Deferred.succeed(answered, undefined)
        return yield* Fiber.join(kept)
      }).pipe(Effect.provide(layer))

      assert.strictEqual(claims.userId, identity.userId)
      assert.deepStrictEqual(yield* calls, ['POST /identity', 'GET /identity'])
    }),
  )

  it.effect('sends a call that needs no user alone', () => {
    const { calls, layer } = recordCalls(answerKnown)
    return Effect.gen(function* () {
      const api = yield* ApiClient

      yield* api.health.get()

      assert.deepStrictEqual(yield* calls, ['GET /health'])
    }).pipe(Effect.provide(layer))
  })

  it.effect('fails a guarded call by the failure of its recognition, sending no more of it', () => {
    const { calls, layer } = recordCalls(() => Effect.succeed(new Response(null, { status: 503 })))
    return Effect.gen(function* () {
      const api = yield* ApiClient

      const error = yield* Effect.flip(api.identity.get())

      assert.instanceOf(error, HttpClientError.HttpClientError)
      assert.deepStrictEqual(
        { method: error.request.method, status: error.response?.status },
        { method: 'POST', status: 503 },
      )
      assert.deepStrictEqual(yield* calls, ['POST /identity'])
    }).pipe(Effect.provide(layer))
  })

  it.effect('asks again at the next guarded call for a recognition that failed', () => {
    const lost = [new Response(null, { status: 503 })]
    const { calls, layer } = recordCalls((call) =>
      Effect.fromNullishOr(lost.shift()).pipe(Effect.catch(() => answerKnown(call))),
    )
    return Effect.gen(function* () {
      const api = yield* ApiClient
      yield* Effect.flip(api.identity.get())

      const claims = yield* api.identity.get()

      assert.strictEqual(claims.userId, identity.userId)
      assert.deepStrictEqual(yield* calls, ['POST /identity', 'POST /identity', 'GET /identity'])
    }).pipe(Effect.provide(layer))
  })
})
