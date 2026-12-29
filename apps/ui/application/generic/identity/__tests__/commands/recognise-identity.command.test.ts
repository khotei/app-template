import { assert, describe, it } from '@effect/vitest'
import { Effect, Layer, Schema } from 'effect'
import { Query, Renderer } from 'effect/ui'

import { IdentityUnknownError } from '@app-template/ui-kernel/api-client'
import { answerDown, answerJson, scriptApi } from '@app-template/ui-kernel/api-client/testing'

import { RecogniseIdentity } from '#identity/commands/recognise-identity.command'

const identity = { userId: '01980000-0000-7000-8000-000000000001' }
const registered = answerJson(identity, 201)
const known = answerJson(identity)
const identityUnknown = Schema.encodeSync(IdentityUnknownError)(new IdentityUnknownError())
const unknown = answerJson(identityUnknown, 401)

/** The Command over `api`. */
const layerRecogniseIdentity = (api: ReturnType<typeof scriptApi>) =>
  RecogniseIdentity.layer.pipe(
    Layer.provide(api.layer),
    Layer.merge(Query.layer()),
    Layer.merge(Layer.mock(Renderer.Refs, {})),
  )

describe('RecogniseIdentity', () => {
  it.effect('has the api recognise the user, then reads them by their cookie', () => {
    const api = scriptApi({ 'GET /identity': [known], 'POST /identity': [registered] })
    return Effect.gen(function* () {
      const recogniseIdentity = yield* RecogniseIdentity

      yield* recogniseIdentity({})

      assert.deepStrictEqual(yield* api.calls, ['POST /identity', 'GET /identity'])
    }).pipe(Effect.provide(layerRecogniseIdentity(api)))
  })

  it.effect('fails as the user unknown where the browser kept no cookie', () => {
    const api = scriptApi({ 'GET /identity': [unknown], 'POST /identity': [registered] })
    return Effect.gen(function* () {
      const recogniseIdentity = yield* RecogniseIdentity

      const error = yield* Effect.flip(recogniseIdentity({}))

      assert.deepStrictEqual(
        yield* Schema.encodeEffect(RecogniseIdentity.error)(error),
        identityUnknown,
      )
    }).pipe(Effect.provide(layerRecogniseIdentity(api)))
  })

  it.effect('reads no user the api failed to recognise', () => {
    const api = scriptApi({ 'POST /identity': [answerDown] })
    return Effect.gen(function* () {
      const recogniseIdentity = yield* RecogniseIdentity

      yield* Effect.flip(recogniseIdentity({}))

      assert.deepStrictEqual(yield* api.calls, ['POST /identity'])
    }).pipe(Effect.provide(layerRecogniseIdentity(api)))
  })
})
