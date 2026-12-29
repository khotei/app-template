import { assert, describe, it } from '@effect/vitest'
import { Array as Arr, Effect, Layer, Schema } from 'effect'
import { HttpClient, HttpClientResponse } from 'effect/http'
import { Spy } from 'effect/testing'
import { Query, Renderer } from 'effect/ui'

import { ApiClient } from '@app-template/ui-kernel/api-client'

import { RecogniseIdentity } from '#identity/commands/recognise-identity.command'

const registered = () =>
  Response.json({ userId: '01980000-0000-7000-8000-000000000001' }, { status: 201 })
const known = () => Response.json({ userId: '01980000-0000-7000-8000-000000000001' })
const unknown = () => Response.json({ _tag: 'IdentityUnknownError' }, { status: 401 })
const down = () => new Response('down', { status: 503 })

/** The Command over an api that gives the next of `answers` at each call, and its calls. */
const answerInTurn = (answers: ReadonlyArray<() => Response>) => {
  const rest = [...answers]
  const send = Spy.effect((_method: string) => {
    const answer = rest.shift()

    return answer === undefined
      ? Effect.die('one call more than the case answers')
      : Effect.sync(answer)
  })

  return {
    calls: Effect.sync(() => Arr.map(Spy.runs(send), ({ args: [method] }) => method)),
    layer: RecogniseIdentity.layer.pipe(
      Layer.provide(ApiClient.layer({ baseUrl: 'https://api.test' })),
      Layer.provide(
        Layer.succeed(
          HttpClient.HttpClient,
          HttpClient.make((request) =>
            send(request.method).pipe(
              Effect.map((response) => HttpClientResponse.fromWeb(request, response)),
            ),
          ),
        ),
      ),
      Layer.merge(Query.layer()),
      Layer.merge(Layer.mock(Renderer.Refs, {})),
    ),
  }
}

describe('RecogniseIdentity', () => {
  it.effect('has the api recognise the user, then reads them by their cookie', () => {
    const { calls, layer } = answerInTurn([registered, known])
    return Effect.gen(function* () {
      const recogniseIdentity = yield* RecogniseIdentity

      yield* recogniseIdentity({})

      assert.deepStrictEqual(yield* calls, ['POST', 'GET'])
    }).pipe(Effect.provide(layer))
  })

  it.effect('fails as the user unknown where the browser kept no cookie', () => {
    const { layer } = answerInTurn([registered, unknown])
    return Effect.gen(function* () {
      const recogniseIdentity = yield* RecogniseIdentity

      const error = yield* Effect.flip(recogniseIdentity({}))

      assert.deepStrictEqual(yield* Schema.encodeEffect(RecogniseIdentity.error)(error), {
        _tag: 'IdentityUnknownError',
      })
    }).pipe(Effect.provide(layer))
  })

  it.effect('reads no user the api failed to recognise', () => {
    const { calls, layer } = answerInTurn([down])
    return Effect.gen(function* () {
      const recogniseIdentity = yield* RecogniseIdentity

      yield* Effect.flip(recogniseIdentity({}))

      assert.deepStrictEqual(yield* calls, ['POST'])
    }).pipe(Effect.provide(layer))
  })
})
