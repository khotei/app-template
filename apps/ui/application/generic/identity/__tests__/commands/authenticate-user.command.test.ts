import { assert, describe, it } from '@effect/vitest'
import { Effect, Layer, Schema } from 'effect'
import { Query, Renderer } from 'effect/ui'

import { answerDown, answerJson, scriptApi } from '@app-template/ui-kernel/api-client/testing'

import { AuthenticateUser } from '#identity/commands/authenticate-user.command'

const identity = { userId: '01980000-0000-7000-8000-000000000001' }
const registered = answerJson(identity, 201)
const known = answerJson(identity)
const unknown = answerJson({ _tag: 'IdentityUnknownError' }, 401)

/** The Command over `api`. */
const layerAuthenticateUser = (api: ReturnType<typeof scriptApi>) =>
  AuthenticateUser.layer.pipe(
    Layer.provide(api.layer),
    Layer.merge(Query.layer()),
    Layer.merge(Layer.mock(Renderer.Refs, {})),
  )

describe('AuthenticateUser', () => {
  it.effect('has the api recognise the user, then reads them by their cookie', () => {
    const api = scriptApi({ 'GET /identity': [known], 'POST /identity': [registered] })
    return Effect.gen(function* () {
      const authenticate = yield* AuthenticateUser

      yield* authenticate({})

      assert.deepStrictEqual(yield* api.calls, ['POST /identity', 'GET /identity'])
    }).pipe(Effect.provide(layerAuthenticateUser(api)))
  })

  it.effect('fails as the user unknown where the browser kept no cookie', () => {
    const api = scriptApi({ 'GET /identity': [unknown], 'POST /identity': [registered] })
    return Effect.gen(function* () {
      const authenticate = yield* AuthenticateUser

      const error = yield* Effect.flip(authenticate({}))

      assert.deepStrictEqual(yield* Schema.encodeEffect(AuthenticateUser.error)(error), {
        _tag: 'IdentityUnknownError',
      })
    }).pipe(Effect.provide(layerAuthenticateUser(api)))
  })

  it.effect('reads no user the api failed to recognise', () => {
    const api = scriptApi({ 'POST /identity': [answerDown] })
    return Effect.gen(function* () {
      const authenticate = yield* AuthenticateUser

      yield* Effect.flip(authenticate({}))

      assert.deepStrictEqual(yield* api.calls, ['POST /identity'])
    }).pipe(Effect.provide(layerAuthenticateUser(api)))
  })
})
