import { assert, describe, it } from '@effect/vitest'
import { Duration, Effect, Layer, Option, Redacted } from 'effect'
import { Cookies, HttpClient, type HttpClientResponse } from 'effect/http'

import { owner } from '@app-template/application/chat/testing'
import { IdentityClaims, IdentityUnknownError } from '@app-template/application/identity/domain'
import { ApiClient, layerApiClientTest } from '@app-template/rest-api/testing'

import { layerApiServerTest, layerApiTest, ownerCookie } from '#testing/api.test-layer'

const issuedCookie: Cookies.Cookie['options'] = {
  maxAge: Duration.seconds(31_536_000),
  httpOnly: true,
  sameSite: 'lax',
}

const readUserSecretCookie = (response: HttpClientResponse.HttpClientResponse) =>
  Cookies.get(response.cookies, 'user_secret')

const claims = new IdentityClaims({ userId: owner })

const freshSecret = 'n3Wk8V0m2bZ9yT_4kW-1sN7uP5oA6dLcE0fG8hI2jQ7'

/** An `IdentityAuthenticator` that recognises any secret as a new user's, with `freshSecret`. */
const newcomer = {
  recognise: () => Effect.succeed({ claims, secret: Redacted.make(freshSecret) }),
}

/** An `IdentityAuthenticator` that recognises and authenticates any secret as `owner`'s. */
const known = {
  recognise: (secret: Redacted.Redacted<string>) => Effect.succeed({ claims, secret }),
  authenticate: () => Effect.succeed(claims),
}

describe('identity', () => {
  it.effect('POST /identity is 201 with an HttpOnly, Lax, one-year cookie and no Secure', () =>
    Effect.gen(function* () {
      const api = yield* ApiClient

      const [, response] = yield* api.identity.recognise({ responseMode: 'decoded-and-response' })

      const cookie = readUserSecretCookie(response).pipe(Option.getOrThrow)
      assert.strictEqual(response.status, 201)
      assert.strictEqual(cookie.value, freshSecret)
      assert.deepStrictEqual(cookie.options, issuedCookie)
    }).pipe(Effect.provide(layerApiTest({ identity: newcomer }))),
  )

  it.effect('POST /identity of an api whose cookie is Secure sets the cookie Secure', () =>
    Effect.gen(function* () {
      const api = yield* ApiClient

      const [, response] = yield* api.identity.recognise({ responseMode: 'decoded-and-response' })

      const cookie = readUserSecretCookie(response).pipe(Option.getOrThrow)
      assert.deepStrictEqual(cookie.options, { ...issuedCookie, secure: true })
    }).pipe(
      Effect.provide(
        layerApiClientTest().pipe(
          Layer.provideMerge(layerApiServerTest({ identity: newcomer }, { secureCookie: true })),
        ),
      ),
    ),
  )

  it.effect(
    'POST /identity with the cookie of a known user returns their identity and refreshes the cookie',
    () =>
      Effect.gen(function* () {
        const api = yield* ApiClient

        const [, response] = yield* api.identity.recognise({ responseMode: 'decoded-and-response' })

        const cookie = readUserSecretCookie(response).pipe(Option.getOrThrow)
        assert.strictEqual(yield* response.text, `{"userId":"${owner}"}`)
        assert.strictEqual(
          cookie.value,
          Cookies.get(ownerCookie, 'user_secret').pipe(Option.getOrThrow).value,
        )
        assert.deepStrictEqual(cookie.options, issuedCookie)
      }).pipe(Effect.provide(layerApiTest({ identity: known }, ownerCookie))),
  )

  it.effect(
    'GET /identity with the cookie of a known user is 200 with their identity, setting no cookie',
    () =>
      Effect.gen(function* () {
        const api = yield* ApiClient

        const [, response] = yield* api.identity.get({ responseMode: 'decoded-and-response' })

        assert.strictEqual(response.status, 200)
        assert.strictEqual(yield* response.text, `{"userId":"${owner}"}`)
        assert.isTrue(readUserSecretCookie(response).pipe(Option.isNone))
      }).pipe(Effect.provide(layerApiTest({ identity: known }, ownerCookie))),
  )

  it.effect.each([
    { name: 'a forged cookie', cookies: Cookies.fromSetCookie('user_secret=forged') },
    { name: 'no cookie', cookies: Cookies.empty },
  ])(
    'GET /identity with $name is 401 IdentityUnknownError, recognising none and setting no cookie',
    ({ cookies }) =>
      Effect.gen(function* () {
        const http = yield* HttpClient.HttpClient

        // The api's client hands back no response on a failure, so the raw one reads its cookies.
        const response = yield* http.get('/identity')

        assert.strictEqual(response.status, 401)
        assert.deepStrictEqual(yield* response.json, { _tag: 'IdentityUnknownError' })
        assert.isTrue(readUserSecretCookie(response).pipe(Option.isNone))
      }).pipe(
        Effect.provide(
          layerApiTest(
            { identity: { authenticate: () => Effect.fail(new IdentityUnknownError()) } },
            cookies,
          ),
        ),
      ),
  )
})
