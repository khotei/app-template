import { assert, describe, it } from '@effect/vitest'
import { Array as Arr, Duration, Effect, Layer, Option, Redacted, Ref } from 'effect'
import { Cookies, HttpClient } from 'effect/http'

import { owner } from '@app-template/application/chat/testing'
import { IdentityClaims } from '@app-template/application/identity/domain'
import { ApiClient, layerApiClientTest } from '@app-template/rest-api/testing'

import {
  layerApiServerTest,
  layerApiTest,
  ownerCookie,
  unrecognised,
} from '#testing/api.test-layer'

const issuedCookie: Cookies.Cookie['options'] = {
  httpOnly: true,
  maxAge: Duration.seconds(31_536_000),
  sameSite: 'lax',
}

const claims = new IdentityClaims({ userId: owner })

const freshSecret = 'n3Wk8V0m2bZ9yT_4kW-1sN7uP5oA6dLcE0fG8hI2jQ7'

/** An `IdentityAuthenticator` that recognises any secret as a new user's, with `freshSecret`. */
const newcomer = {
  recognise: () => Effect.succeed({ claims, secret: Redacted.make(freshSecret) }),
}

/** An `IdentityAuthenticator` that recognises any secret as `owner`'s. */
const known = {
  recognise: (secret: Redacted.Redacted<string>) => Effect.succeed({ claims, secret }),
}

describe('identity', () => {
  it.effect('POST /identity is 201 with an HttpOnly, Lax, one-year cookie and no Secure', () =>
    Effect.gen(function* () {
      const api = yield* ApiClient

      const [, response] = yield* api.identity.recognise({ responseMode: 'decoded-and-response' })

      const cookie = Cookies.get(response.cookies, 'user_secret').pipe(Option.getOrThrow)
      assert.strictEqual(response.status, 201)
      assert.strictEqual(cookie.value, freshSecret)
      assert.deepStrictEqual(cookie.options, issuedCookie)
    }).pipe(Effect.provide(layerApiTest({ identity: newcomer }))),
  )

  it.effect('POST /identity of an api whose cookie is Secure sets the cookie Secure', () =>
    Effect.gen(function* () {
      const api = yield* ApiClient

      const [, response] = yield* api.identity.recognise({ responseMode: 'decoded-and-response' })

      const cookie = Cookies.get(response.cookies, 'user_secret').pipe(Option.getOrThrow)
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

        const cookie = Cookies.get(response.cookies, 'user_secret').pipe(Option.getOrThrow)
        assert.strictEqual(yield* response.text, `{"userId":"${owner}"}`)
        assert.strictEqual(
          cookie.value,
          Cookies.get(ownerCookie, 'user_secret').pipe(Option.getOrThrow).value,
        )
        assert.deepStrictEqual(cookie.options, issuedCookie)
      }).pipe(Effect.provide(layerApiTest({ identity: known }, ownerCookie))),
  )

  it.effect(
    "GET /identity is 200 with the identity of the user the cookie's secret names, setting no cookie",
    () => {
      const secrets = Ref.makeUnsafe<ReadonlyArray<Redacted.Redacted<string>>>([])
      return Effect.gen(function* () {
        const api = yield* ApiClient

        const [, response] = yield* api.identity.get({ responseMode: 'decoded-and-response' })

        assert.strictEqual(response.status, 200)
        assert.strictEqual(yield* response.text, `{"userId":"${owner}"}`)
        assert.deepStrictEqual(
          Arr.map(yield* Ref.get(secrets), (secret) => Redacted.value(secret)),
          [Cookies.get(ownerCookie, 'user_secret').pipe(Option.getOrThrow).value],
        )
        assert.isTrue(Cookies.get(response.cookies, 'user_secret').pipe(Option.isNone))
      }).pipe(
        Effect.provide(
          layerApiTest(
            {
              identity: {
                authenticate: (secret) =>
                  Ref.update(secrets, (all) => Arr.append(all, secret)).pipe(Effect.as(claims)),
              },
            },
            ownerCookie,
          ),
        ),
      )
    },
  )

  it.effect(
    'GET /identity with a forged cookie is 401 IdentityUnknownError, setting no cookie',
    () =>
      Effect.gen(function* () {
        const http = yield* HttpClient.HttpClient

        // The api's client hands back no response on a failure, so the raw one reads its cookies.
        const response = yield* http.get('/identity')

        assert.strictEqual(response.status, 401)
        assert.deepStrictEqual(yield* response.json, { _tag: 'IdentityUnknownError' })
        assert.isTrue(Cookies.get(response.cookies, 'user_secret').pipe(Option.isNone))
      }).pipe(
        Effect.provide(
          layerApiTest({ identity: unrecognised }, Cookies.fromSetCookie('user_secret=forged')),
        ),
      ),
  )
})
